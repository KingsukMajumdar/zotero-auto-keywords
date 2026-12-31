---
title: "{{ title | replace('"', "'") }}"
citekey: "{{ citekey }}"
year: "{{ date | format("YYYY") if date }}"
doi: "{{ DOI }}"
keywords:
{%- for t in tags %}
  - "{{ t.tag | replace('"', "'") }}"
{%- endfor %}
---

# {{ title }}

🔗 [Open in Zotero]({{ desktopURI }})

## 🏷️ Keywords

{% if tags and tags.length %}{% for t in tags %}- {{ t.tag }}
{% endfor %}{% else %}No keywords in Zotero for this paper.
{% endif %}
## 🔍 Abstract

{{ abstractNote }}

## ✍️ My Notes

{% persist "mynotes" %}{% if isFirstImport %}
Write here. This part stays when the paper is imported again.
{% endif %}{% endpersist %}
