# How the profile is built

Every image on the profile is generated. Nothing is hand-edited.

| What | Source | Command |
| --- | --- | --- |
| Copy, links, colors | `profile.config.mjs` | edit, then `npm run render` |
| Cards (`assets/dark`, `assets/light`) | `design/cards.mjs` | `npm run render` (needs Chrome or Edge installed) |
| `README.md` | `scripts/readme.mjs` | written by `npm run render` |
| Site screenshots (`assets/shots`) | live sites | `npm run shots`, then `npm run render` |
| Activity (`assets/stats-*.svg`) | GitHub GraphQL | the workflow, every 6 hours |

Run the stats locally with `GH_TOKEN=$(gh auth token) npm run stats`.

## The system

The profile reads as a set of engineering drawing sheets: a header strip with a sheet number,
a 24px drafting grid, and registration marks in the corners. Instrument Serif for names and
headlines, Geist for reading text, Geist Mono for annotations.

The layout follows [github.com/0xdevcollins](https://github.com/0xdevcollins). The code here was written for this repo.

## Rules

- Every image ships in a light and a dark version. GitHub picks one with `prefers-color-scheme`.
- Alt text carries the full content of each image, so the page reads fine without the pictures.
- The activity card lists public pull requests only. Nothing from a private repo is shown.
- "Used in" on the stack sheet is computed from each project's `uses`, so it cannot drift.

## Fonts

Instrument Serif, Geist and Geist Mono, all under the SIL Open Font License, from Fontsource.
