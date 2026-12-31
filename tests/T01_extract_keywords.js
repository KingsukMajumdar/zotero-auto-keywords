/*
 * Title         : T01_extract_keywords.js
 * Purpose       : Check the keyword reader with sample paper text
 * Compiler      : Node.js 18 or newer (run: node tests/T01_extract_keywords.js)
 * OS            : Manjaro, Kubuntu
 * Version       : V1
 * Written on    : 31-12-2026
 * Revision Date : 31-12-2026
 * Author        : Kingsuk Majumdar
 * Copyright (c) 2026 Kingsuk Majumdar
 *
 * "Trust, but test."
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const code = fs.readFileSync(path.join(__dirname, "..", "src", "bootstrap.js"), "utf8");
const box = vm.createContext({ Zotero: {}, setTimeout });
vm.runInContext(code, box);

const cases = [
    ["IEEE, comma",
     "Abstract\u2014 x.\nKeywords\u2014Solar PV, K Means, Grid-Connected\nSystem, MPPT\nI. INTRODUCTION\nText",
     ["Solar PV", "K Means", "Grid-Connected System", "MPPT"]],
    ["Index Terms, cut word, full stop",
     "Index Terms\u2014Partial shading, optimi-\nzation, and MPPT.\nI. I NTRODUCTION\nText",
     ["Partial shading", "optimization", "MPPT"]],
    ["One keyword in each line",
     "Keywords:\nMicrogrid\nEnergy storage\n\nA B S T R A C T\nText",
     ["Microgrid", "Energy storage"]],
    ["Semicolon",
     "Key words: wind; hybrid system; R&D\n\nText",
     ["wind", "hybrid system", "R&D"]],
    ["Unsafe text is rejected",
     "Keywords: <a onclick=\"x\">PV</a>, \\input{file}, \u202Eabc, solar PV, MPPT",
     ["solar PV", "MPPT"]],
    ["Text continues after the last full stop",
     "Index Terms\u2014Bipolar direct AC/AC converter, du-\nal-bus, flexible bus, flexible control. This work was supported by A, B\nText",
     ["Bipolar direct AC/AC converter", "dual-bus", "flexible bus", "flexible control"]],
    ["Version numbers and short forms are not cut",
     "Keywords: Meteonorm 8.0, AC vs. DC grid, MPPT. The demand of energy",
     ["Meteonorm 8.0", "AC vs. DC grid", "MPPT"]],
    ["New line without a full stop, then a section",
     "Keywords\u2014solar PV, Grid-Connected\nSystem, MPPT\nII. SYSTEM MODEL\nText",
     ["solar PV", "Grid-Connected System", "MPPT"]],
    ["New line without a full stop, then a sentence",
     "Keywords\u2014solar PV, MPPT\nRenewable sources have become very popular in many countries\nand more, text",
     ["solar PV", "MPPT"]],
    ["Full stop and new line",
     "Keywords\u2014solar PV, flexible control.\nThe demand is high, and so on",
     ["solar PV", "flexible control"]],
    ["Keyword that continues on the next line is kept",
     "Keywords: solar, IEC 61850,\n5 MW plant, 100 kW\nconverter, MPPT\n1. Introduction",
     ["solar", "IEC 61850", "5 MW plant", "100 kW converter", "MPPT"]],
    ["No heading", "Only plain text", []]
];

let failed = 0;
for (const [name, text, expected] of cases) {
    const got = Array.from(box.extractKeywords(text).words);
    const ok = JSON.stringify(got) === JSON.stringify(expected);
    if (!ok) failed += 1;
    console.log((ok ? "✅ " : "❌ ") + name + (ok ? "" : "\n   got: " + JSON.stringify(got)));
}
console.log(failed ? failed + " test(s) failed" : "All tests passed");
process.exit(failed ? 1 : 0);
