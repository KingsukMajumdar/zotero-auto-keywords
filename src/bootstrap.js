/*
 * Title         : bootstrap.js (Zotero plugin "Auto Keywords")
 * Purpose       : Adds the keywords of each new paper as Zotero tags, automatically.
 *                 It reads "Index Terms" / "Keywords" from the attached PDF.
 *                 After the first install it also checks the old papers, once.
 * Compiler      : none (runs inside Zotero 10)
 * OS            : Kubuntu, Manjaro, Windows 11
 * Version       : V1.0.3
 * Written on    : 31-12-2026
 * Revision Date : 31-12-2026
 * Author        : Kingsuk Majumdar
 * Copyright (c) 2026 Kingsuk Majumdar
 *
 * Changes in V1.0.3 :
 *   The list also ends at a new line without a full stop, when the next line
 *   starts a section, a sentence or a footnote
 *
 * Changes in V1.0.2 :
 *   The list now ends at the full stop after the last keyword, also when the
 *   text of the PDF continues on the same line
 *
 * Changes in V1.0.1 (security):
 *   1. Text from papers is cleaned before it is shown in the small message
 *   2. Keywords with code, markup or hidden characters are rejected
 *   3. The update address is a dead one, so nobody can push a changed plugin
 *
 * "Do it once, and let the machine repeat it."
 */

/* global Zotero, setTimeout */

// ------------------------------------------------------------ Stage 1: Settings
const WAIT_SECONDS = 90;     // how long to wait for the PDF of a new paper
const SCAN_CHARS   = 15000;  // how much text from the start of the PDF is searched
const MAX_BLOCK    = 700;    // longest keyword block that is accepted
const MAX_TAGS     = 15;     // most keywords taken from one paper
const PREF_DONE    = "extensions.autokeywords.firstCheckDone";

// Words left over from paper templates
const DROP = new Set(["component", "formatting", "style", "styling", "insert",
                      "key words", "keywords", "etc"]);

// Characters that never belong to a real keyword: markup, TeX commands, control
// characters, and hidden characters that change the direction of the text
const UNSAFE = /[<>{}\\`\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/;

let observerID = null;
let active = false;
let queue = Promise.resolve();   // PDFs are read one by one, to keep the laptop light

// ------------------------------------------------------------ Stage 2: Patterns
const START = new RegExp(
    "(?:\\bI\\s*N\\s*D\\s*E\\s*X\\s+T\\s*E\\s*R\\s*M\\s*S" +
    "|\\bK\\s*E\\s*Y\\s*-?\\s*W\\s*O\\s*R\\s*D\\s*S(?:\\s+and\\s+phrases)?)" +
    "\\b[\\s\\u2014\\u2013\\-:.|]*", "i");

const STOPS = [
    /\bI\s*N\s*T\s*R\s*O\s*D\s*U\s*C\s*T\s*I\s*O\s*N\b/i,
    /\bA\s*B\s*S\s*T\s*R\s*A\s*C\s*T\b/i,
    /\bNomenclature\b/i,
    /\b(?:Received|Manuscript|Corresponding author)\b/i,
    /\u00A9|\b97[89]-|\bdoi\b|https?:/i,
    /\.\s*(?:\n|$)/,
    /\n\s*\n/
];

// Short forms whose full stop does not end the keyword list
const SHORT_FORMS = /(?:^|[\s,;])(?:vs|etc|eq|fig|no|st|dr|approx|incl)$/i;

// ------------------------------------------------------------ Stage 3: Extraction
// The list ends at the first full stop that follows a complete word, but only
// if at least one separator came before it. Numbers such as 8.0 are not cut.
function cutAtFullStop(block) {
    const fullStop = /[A-Za-z0-9)\]]\.(?=\s)/g;
    let m;
    while ((m = fullStop.exec(block))) {
        const before = block.slice(0, m.index + 1);
        if (!/[,;\u00B7\u2022|]/.test(before)) continue;
        if (SHORT_FORMS.test(before) || /(?:^|[\s,;.])[A-Za-z]$/.test(before)) continue;
        return before;
    }
    return block;
}

function cleanWord(part) {
    return part.replace(/\uFB03/g, "ffi").replace(/\uFB04/g, "ffl")
               .replace(/\uFB00/g, "ff").replace(/\uFB01/g, "fi")
               .replace(/\uFB02/g, "fl").replace(/[\u2122\u00AE]/g, "")
               .replace(/\s+/g, " ")
               .replace(/([A-Za-z]) \u2013 ([A-Za-z])/g, "$1-$2")
               .replace(/^\s*and\s+/i, "")
               .replace(/\s+etc\.?\s*$/i, "")
               .replace(/^[\s\-\u2014\u2013:.|]+|[\s.:|]+$/g, "");
}

// How a line starts when the keyword list is already over
const NEXT_PART = new RegExp("^\\s*(?:" + [
    "[IVX]{1,4}\\s*\\.\\s*[A-Z]",                      // II. SYSTEM MODEL
    "\\d{1,2}(?:\\.\\s*|\\s+)[A-Z][A-Za-z]{3,}",         // 1. Introduction
    "(?:The|This|These|We|It|An?|In|With|Due|As|Recently|Nowadays)\\s",
    "(?:E-?mail|Copyright|Digital Object|Authorized|Fig\\.)"
].join("|") + ")");

function cutAtNewPart(block) {
    for (let i = block.indexOf("\n"); i !== -1; i = block.indexOf("\n", i + 1)) {
        if (block.slice(0, i).trim() && NEXT_PART.test(block.slice(i + 1, i + 80))) {
            return block.slice(0, i);
        }
    }
    return block;
}

function isTooLong(text) {
    return text.length > 60 || text.split(" ").length > 7;
}

function extractKeywords(fullText) {
    const text = fullText.slice(0, SCAN_CHARS).replace(/\r/g, "");
    if (!text.trim()) return { words: [], why: "PDF has no readable text (scanned?)" };

    const hit = START.exec(text);
    if (!hit) return { words: [], why: "no Keywords or Index Terms heading" };

    let block = text.slice(hit.index + hit[0].length).slice(0, MAX_BLOCK);
    let end = block.length;
    for (const stop of STOPS) {
        const m = stop.exec(block);
        if (m && m.index > 0 && m.index < end) end = m.index;
    }
    block = cutAtFullStop(cutAtNewPart(block.slice(0, end)))
                 .replace(/\s+(?:I|1)\s*[.)]?\s*$/, "")          // section number
                 .replace(/([a-z])-\s*\n\s*([a-z])/g, "$1$2");   // word cut by a line

    let parts;
    if (block.includes(";"))                parts = block.split(";");
    else if (/[\u00B7\u2022|]/.test(block)) parts = block.split(/[\u00B7\u2022|]/);
    else if (block.includes(","))           parts = block.split(",");
    else                                    parts = block.split("\n");

    const seen = new Set();
    const words = [];
    for (const part of parts) {
        let w = cleanWord(part);
        let last = false;
        if (isTooLong(w) && part.trim().includes("\n")) {   // a sentence joined the last keyword
            w = cleanWord(part.trim().split("\n")[0]);
            last = true;
        }
        const low = w.toLowerCase();
        const good = w.length > 1 && !isTooLong(w) && !UNSAFE.test(w)
                  && /[A-Za-z]/.test(w) && !DROP.has(low) && !seen.has(low);
        if (good) {
            seen.add(low);
            words.push(w);
        }
        if (last) break;
    }
    return { words: words.slice(0, MAX_TAGS),
             why: "heading found, but the keywords could not be separated" };
}

// ------------------------------------------------------------ Stage 4: One paper
const wait = ms => new Promise(done => setTimeout(done, ms));

// Real keywords only. Marks such as /unread are not counted.
function hasKeywords(item) {
    return item.getTags().some(t => !t.tag.startsWith("/"));
}

function getPDFs(item) {
    return item.getAttachments()
               .map(id => Zotero.Items.get(id))
               .filter(att => att && att.attachmentContentType === "application/pdf");
}

function needsKeywords(item) {
    return item && item.isRegularItem() && !item.deleted
        && item.isEditable() && !hasKeywords(item);
}

async function tagFromPDF(item) {
    if (!active || !needsKeywords(item)) return 0;
    for (const att of getPDFs(item)) {
        let words = [];
        try {
            words = extractKeywords((await att.attachmentText) || "").words;
        } catch (e) {
            Zotero.logError(e);
        }
        if (!words.length) continue;
        if (!active || !needsKeywords(item)) return 0;
        for (const w of words) item.addTag(w, 1);   // 1 = automatic tag
        await item.saveTx();
        return words.length;
    }
    return 0;
}

function addToQueue(item) {
    const job = queue.then(() => tagFromPDF(item));
    queue = job.catch(e => Zotero.logError(e));
    return job;
}

function plainTitle(item) {
    return item.getField("title").replace(/[^\p{L}\p{N} .,:()\-]/gu, " ")
               .replace(/\s+/g, " ").trim().slice(0, 60);
}

function showMessage(text) {
    try {
        const win = new Zotero.ProgressWindow({ closeOnClick: true });
        win.changeHeadline("Auto Keywords");
        win.addDescription(text);
        win.show();
        win.startCloseTimer(5000);
    } catch (e) {
        Zotero.logError(e);
    }
}

// ------------------------------------------------------------ Stage 5: New papers
async function handleNewPaper(id) {
    for (let second = 0; active && second <= WAIT_SECONDS; second += 3) {
        await wait(3000);
        const item = Zotero.Items.get(id);
        if (!needsKeywords(item)) return;
        if (!getPDFs(item).length) continue;
        const count = await addToQueue(item);
        if (count) {
            showMessage(count + " keywords added: " + plainTitle(item));
            return;
        }
        // The PDF may still be downloading, so try a second time, then stop
        await wait(10000);
        const again = await addToQueue(item);
        if (again) {
            showMessage(again + " keywords added: " + plainTitle(item));
        }
        return;
    }
}

const observer = {
    notify(event, type, ids) {
        if (event !== "add" || type !== "item") return;
        for (const id of ids) {
            const item = Zotero.Items.get(id);
            if (item && item.isRegularItem()) {
                handleNewPaper(id).catch(e => Zotero.logError(e));
            }
        }
    }
};

// ------------------------------------------------------------ Stage 6: Old papers, once
async function checkOldPapers() {
    if (Zotero.Prefs.get(PREF_DONE, true)) return;
    await wait(5000);
    const items = await Zotero.Items.getAll(Zotero.Libraries.userLibraryID, true);
    await Zotero.Items.loadDataTypes(items);
    let papers = 0;
    for (const item of items) {
        if (!active) return;
        if (await addToQueue(item)) papers += 1;
    }
    Zotero.Prefs.set(PREF_DONE, true, true);
    showMessage("Old papers checked. Keywords added to " + papers + " paper(s).");
}

// ------------------------------------------------------------ Stage 7: Plugin start and stop
function install() {}

async function startup() {
    await Zotero.initializationPromise;
    active = true;
    observerID = Zotero.Notifier.registerObserver(observer, ["item"], "autokeywords");
    Zotero.uiReadyPromise
        .then(checkOldPapers)
        .catch(e => Zotero.logError(e));
}

function shutdown() {
    active = false;
    if (observerID) {
        Zotero.Notifier.unregisterObserver(observerID);
        observerID = null;
    }
}

function uninstall() {}
