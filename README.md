# CraveTrade

Static Next.js educational website for the SMC manuscript curriculum.

## Requirements
- Node.js 20+
- Python 3.10+ with `python-docx`

## Commands
```bash
npm install
npm run extract:manuscript
npm run validate:content
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npx serve out
```

The production static export is written to `out/`. There is no API, database, authentication, analytics, or server runtime.

## Counts
- 38 lesson resources across 9 phases
- 12 indicator resources
- A searchable glossary and methodology page

## Source safety
`SMC_Master_Manuscript_v1_Draft.docx` is preserved under `source/` and remains outside `public/` and static export output. It is also kept unchanged at the repository root. Extracted content is under `src/content/generated/`.
