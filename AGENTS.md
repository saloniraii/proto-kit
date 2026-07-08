# Agent notes for this repo

Read this before restructuring `docs/` or anything that affects GitHub Pages.

## Three sites coexist on GitHub Pages — do not remove any of them

This repo publishes via GitHub Pages from the `main` branch, `/docs` folder.
Three independent sites live there side-by-side. They are all in active use
and linked from external places (Slack, Quip, etc.). Removing any of them
breaks live links.

| URL | Files |
| --- | --- |
| `https://git.soma.salesforce.com/pages/arapp/experience-foundry/user-journey.html` | `docs/user-journey.html` (+ `docs/assets/screens/*.png`, `docs/prototype.html`) |
| `https://git.soma.salesforce.com/pages/arapp/experience-foundry/prototype.html` | `docs/prototype.{html,css,js}` (+ `docs/assets/{adrian-rapp,spongebob-few-hours-later}.png`) |
| `https://git.soma.salesforce.com/pages/arapp/experience-foundry/gallery/` | `docs/gallery/` (self-contained: `index.html`, `app.js`, `styles.css`, `teams-data.js`, `assets/`) |

When restructuring, **add to `docs/` — do not flatten `docs/` into the repo
root, and do not delete files outside the area you're working on.**
A previous "flatten" pass removed `user-journey.html` and `prototype.html`
when only the gallery site was being moved; restoring them was a recovery
job (see commit `3a968a4`).

## Cross-machine / cross-session warning

This repo is edited from multiple Claude sessions on multiple machines.
**Always `git pull` before making structural changes**, and prefer additive
commits over sweeping reorganizations. If you see commit messages from a
co-author you don't recognize as your own session, treat the repo as shared
state and check what those commits changed before deleting anything.

## Layout summary

- `docs/` — published to GitHub Pages (see table above)
- `app.js`, `styles.css`, `teams-data.js`, `index.html`, `assets/` at repo root
  — source for the gallery; `docs/gallery/` is the deployed mirror, kept in
  sync by sync commits (e.g. `88a3cb9`, `3735700`).
- `orgchart/` — Python tooling that feeds `teams-data.js`
- `refresh-teams.js` — refreshes team/avatar data
- `screenshot-tooling/` — local-only, gitignored (Playwright)
