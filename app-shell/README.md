# `app-shell/`

Home of the app-shell source that projects prototype against. The layout of this directory depends on which branch you're on.

## On `main`

App shells live as **git submodules** pinned to each upstream's `main`:

```
app-shell/
├── lex-slds/            ← submodule → git.soma.salesforce.com/scg-design-engineering/lex-slds:main
├── slack/               ← submodule → git.soma.salesforce.com/a-rice/slackcrm-hg:main (interim — personal fork)
├── ms-teams/            ← submodule → git.soma.salesforce.com/scg-design-engineering/ms-teams:main
└── spiff/               ← submodule → git.soma.salesforce.com/scg-design-engineering/spiff:main
```

This is a pure baseline reference — no vendored code, no divergence. `main` never accumulates project-specific changes. Each submodule's local `origin` has `pushurl` set to `no-push` to harden against accidental pushes to the upstream.

## On project branches (`p/<project>`)

App shells are **vendored as real tree content** via `git subtree`. No `.gitmodules`, no nested `.git` dirs. Files under `app-shell/*` are regular commits on the project branch and editable like anything else in the repo.

See `CLAUDE.md` at the repo root for the flows that set this up (`Start a new project`) and keep it fresh (`Refresh app shell from upstream`).

## Hard rules

- **Never** `git subtree push` from here. App-shell modifications stay in proto-kit.
- **Never** edit under `app-shell/*` while on `main`. On `main`, these are submodules — edits happen only on project branches.
- Both upstream remotes are configured with `pushurl = no-push` as a second line of defence.
