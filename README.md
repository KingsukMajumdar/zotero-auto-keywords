# 🏷️ Auto Keywords for Zotero

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/Version-V1.0.3-blue.svg)](https://github.com/KingsukMajumdar/zotero-auto-keywords)
[![Zotero 10](https://img.shields.io/badge/Zotero-10-CC2936?style=flat&logo=zotero&logoColor=white)](https://www.zotero.org/)
[![Better BibTeX](https://img.shields.io/badge/Better_BibTeX-9.x-008080?style=flat)](https://github.com/retorquere/zotero-better-bibtex)
[![Obsidian](https://img.shields.io/badge/Obsidian-7C3AED?style=flat&logo=obsidian&logoColor=white)](https://github.com/mgmeyers/obsidian-zotero-integration)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://github.com/KingsukMajumdar/zotero-auto-keywords/tree/main/src)
[![Kubuntu](https://img.shields.io/badge/Kubuntu-24.04_LTS-0079C1?style=flat&logo=kubuntu&logoColor=white)](https://kubuntu.org/)
[![Manjaro](https://img.shields.io/badge/Manjaro-35BFA4?style=flat&logo=manjaro&logoColor=white)](https://manjaro.org/)
[![YouTube](https://img.shields.io/badge/YouTube-FFFFFF?style=flat&logo=YouTube&logoColor=red)](https://www.youtube.com/@LearnWithKingsuk)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=GitHub&logoColor=white)](https://github.com/KingsukMajumdar)

> *"Do it once, and let the machine repeat it."*

Drop a PDF into Zotero, and its printed **Keywords** or **Index Terms** become tags by themselves.
With [Better BibTeX](https://github.com/retorquere/zotero-better-bibtex), these tags also reach the `.bib` file as `keywords = {...}`, and from Zotero they reach your **Obsidian** notes.

```mermaid
flowchart LR
    A["📄 Drop a PDF"] --> B["📚 Zotero 10"]
    B --> C["🏷️ Auto Keywords<br/>adds tags"]
    C --> D["📑 Better BibTeX<br/>.bib file"]
    C --> E["🟣 Zotero Integration<br/>Obsidian note"]
```

| 📌 Item | 📝 Detail |
|---|---|
| **Works with** | Zotero 10 |
| **Internet needed** | No |
| **Author** | Kingsuk Majumdar |
| **Licence** | MIT |

## 🧪 Test conditions

| 💻 Operating system | 🌳 Family | 📚 Zotero | Result |
|---|---|---|---|
| Kubuntu 24.04 LTS | Debian based | Zotero 10 | ✅ Works |
| Manjaro (KDE Plasma) | Arch based | Zotero 10 | ✅ Works |

Windows and macOS are not tested yet.

## ✨ What it does

| 📄 Paper | 🤖 Result |
|---|---|
| New PDF | Keywords are added as tags after some seconds |
| Old papers without tags | Checked once, after the first install |
| Paper that already has tags | Left alone |
| Scanned PDF, or no **Keywords** heading | Nothing is added |

Example:

```text
Renewable Energy | K Means | Grid-Connected Solar PV | Unsupervised learning | MPPT | IPPT
```

## 📥 Install

1. Close Zotero and take a backup of the `Zotero` data folder.
2. Download the `.xpi` file from the **Releases** page. In Firefox, right-click it and choose **Save Link As**.
3. In Zotero, open **Tools > Plugins**, click the gear, and choose **Install Plugin From File**.
4. Restart Zotero.

To update, install the newer `.xpi` in the same way. There is no automatic update.

## 📑 Use it with Better BibTeX (`.bib` file)

[Better BibTeX for Zotero](https://github.com/retorquere/zotero-better-bibtex) writes the Zotero tags as `keywords` and keeps the `.bib` file up to date.

1. Download its `.xpi` from the [Better BibTeX releases](https://github.com/retorquere/zotero-better-bibtex/releases/latest) and install it from **Tools > Plugins**.
2. In **Edit > Settings > Better BibTeX > Export**, check that `keywords` is **not** in **Fields to omit from export**.
3. Right-click **My Library** and choose **Export Library**.
4. Choose the format **Better BibTeX** and tick **Keep updated**.
5. Save the file, for example as `zotero.bib`.

After this, each new PDF updates the `.bib` file by itself:

```bibtex
@inproceedings{singhStatisticalAnalysisUnsupervised2025,
  title = {Statistical Analysis and Unsupervised Clustering of Faults ...},
  keywords = {Grid-Connected Solar PV, IPPT, K Means, MPPT, Renewable Energy, Unsupervised learning}
}
```

> 💡 For LaTeX, this file works with `\cite{}` as usual. The `keywords` field is not printed in normal reference styles.

## 🟣 Use it with Obsidian

The Obsidian plugin [Zotero Integration](https://github.com/mgmeyers/obsidian-zotero-integration) brings the paper and its keywords into a note. It needs Better BibTeX in Zotero.

1. Keep Zotero open.
2. In Obsidian, open **Settings > Community plugins > Browse**, search for **Zotero Integration**, then install and enable it.
3. Copy [`examples/obsidian_note_template.md`](examples/obsidian_note_template.md) into your vault, for example in a `Templates` folder.
4. In **Settings > Zotero Integration**, click **Add Import Format** and fill in:

| 🧩 Field | ✍️ Example |
|---|---|
| **Name** | `Import literature note` |
| **Output Path** | `Literature/{{citekey}}.md` |
| **Template File** | `Templates/obsidian_note_template.md` |

5. Open the command palette (`Ctrl+P`), run **Import literature note**, and choose the paper.

The keywords come as a list in the note:

```text
## 🏷️ Keywords
- Renewable Energy
- K Means
- MPPT
```

> 🔄 If you change tags in Zotero later, import the paper again. Write your own text only between `%% begin mynotes %%` and `%% end mynotes %%`. That part stays, and the rest is replaced.

## ⚙️ How it works

1. Zotero creates a paper entry from the PDF.
2. The plugin waits up to 90 seconds for the PDF.
3. It reads the first 15,000 characters and looks for **Keywords** or **Index Terms**.
4. It saves up to 15 keywords as *automatic* tags.

## ↩️ Undo

Open the menu beside the tag list at the bottom left, and choose **Delete Automatic Tags in This Library**.
This also removes automatic tags that came from websites.

## 🛡️ Security and privacy

- It has no network code, and it sends nothing anywhere.
- It only adds tags. It deletes nothing.
- It rejects keywords with markup, TeX commands or hidden characters.
- Like every Zotero plugin, it runs with full access to Zotero. Read `src/bootstrap.js` before you install it.

## 🛠️ Build and test

```bash
bash S01_build_xpi.sh                  # makes OUTPUT/auto-keywords-VERSION.xpi
node tests/T01_extract_keywords.js     # checks the keyword reader
```

## ⚠️ Known limits

- It understands English headings only.
- A keyword may come out joined or cut, if the text inside the PDF is not clean.
- A word with a hyphen at the end of a line, like `dual-` + `bus`, is joined as `dualbus`.
- If the list has no full stop and a short unknown line follows, a few extra words may still come.
- If a paper already has some tags, the PDF keywords are not added to them.

## 🙏 Related projects

| Project | Used for |
|---|---|
| [Zotero](https://github.com/zotero/zotero) | Reference manager |
| [Better BibTeX for Zotero](https://github.com/retorquere/zotero-better-bibtex) | `.bib` export and citation keys |
| [Obsidian Zotero Integration](https://github.com/mgmeyers/obsidian-zotero-integration) | Notes in Obsidian |

These are separate projects by their own authors. Auto Keywords is not a part of them.

## 📜 Changes

| Version | Change |
|---|---|
| 1.0.3 | The list also ends correctly at a new line without a full stop |
| 1.0.2 | Unwanted words after the last keyword are no longer added |
| 1.0.1 | Safer handling of titles and keywords. No automatic update address |
| 1.0.0 | First version, not released |

---

👨‍🏫 **Kingsuk Majumdar** | 🎥 YouTube: *Learn With Kingsuk* | 💻 <https://github.com/KingsukMajumdar>
