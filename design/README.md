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

The profile is drawn as a design-tool canvas, because the work is turning designs into interfaces.

- **Hero.** The whole editor: toolbar, layers panel listing every section, the selected frame with the name, and an inspector with role, discipline and location.
- **Work.** A screenshot of the live site as a selected frame with its size badge, a comment pin and a cursor, beside an inspect panel with what I build there.
- **Open source.** Component cards with a dashed outline. Each links to the merged pull request.
- **Stack.** A variables table. "Used in" is computed from each project.
- **Activity.** One selected frame with numbers, a weekly chart and the latest public merges.

## Rules

- Every image ships in a light and a dark version. GitHub picks one with `prefers-color-scheme`.
- Alt text carries the full content of each image, so the page reads fine without the pictures.
- The activity card lists public pull requests only. Nothing from a private repo is shown.
- "Used in" on the stack sheet is computed from each project's `uses`, so it cannot drift.

## Fonts

Bricolage Grotesque, Inter and Geist Mono, all under the SIL Open Font License, from Fontsource.
