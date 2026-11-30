# Zero Frontier — Web

Frontend of **Zero Frontier**, an open-source collective of volunteer vibecoders.
*The map ends here. Keep walking.*

React 19 · Vite · React Router · Bootstrap. The API lives in
[`zerofrontier-express`](https://github.com/rblvince/zerofrontier-express). Full spec: `../docs/SPEC.md`.

## Run

```bash
pnpm install
cp .env.example .env   # VITE_API_URL: where the API listens
pnpm dev     # http://localhost:5173 (start the API first)
pnpm test
pnpm lint
```

## Look

*Here Be Pioneers*: the site is a printed nautical chart. Chart paper, buff land, sounding-blue
lines, red ink for people only, IM Fell type. Colours are tokens in `src/index.css`.

## Words

Every string goes through `t()` from `useLanguage()`: `t('nav.missions')`, `t('pages.project.lead', { id })`.
The strings live in `src/i18n/en.js`; a missing one shows its key on the page. English only for now.

## Routes

| Path | Page |
|---|---|
| `/` | home: motto |
| `/missions` | open missions of every project, by role and size |
| `/projects` | published projects, by category and language |
| `/projects/:id` | a project: detail, board, credits |
| `/propose` | propose a project |
| `/me` | my desk |
| `/curator` | curator |
| anything else | 404, *limit of survey* |

## Stages

- [x] **f9** React and layout — routes, shared layout, 404, `t()` everywhere, `LanguageContext`
- [x] **f10** Fetch and CORS — Missions, Projects, Project pages
- [ ] **f11** React CRUD — key dialog, take / deliver / review, propose, `/me`, `/curator`
- [ ] **f12** Authentication
