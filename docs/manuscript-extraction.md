# Manuscript extraction

Run `npm run extract:manuscript` after installing Python and `python-docx`. The script reads the root-source copy and writes `src/content/generated/manuscript.json`. It recognizes phase headings, lesson headings, indicator headings, definition, core-concepts, and insight paragraphs.

The source DOCX is never published under `public/` or copied into `out/`. Extracted text requires source review; its default status is `needs-review`.
