# `app-shell/`

Home of the app-shell source that projects prototype against. The layout of this directory depends on which branch you're on.

## On `main`

App shells live as **git submodules** pinned to each upstream's `main`:

```
app-shell/
├── coreapp-default/     ← submodule → <placeholder upstream>:main
└── slack/               ← submodule → git.soma.salesforce.com/a-rice/slackcrm-hg:main (interim)
```

This is a pure baseline reference — no vendored code, no divergence. `main` never accumulates project-specific changes.

**Currently empty.** Submodules are not wired yet because:
- `coreapp-default` upstream repo does not exist yet
- Slack upstream is an interim personal fork that will be relocated before we rely on it

When both upstreams are ready, the submodules land here in a separate PR.

## On project branches (`p/<project>`)

App shells are **vendored as real tree content** via `git subtree`. No `.gitmodules`, no nested `.git` dirs. Files under `app-shell/*` are regular commits on the project branch and editable like anything else in the repo.

See `CLAUDE.md` at the repo root for the flows that set this up (`Start a new project`) and keep it fresh (`Refresh app shell from upstream`).

## Hard rules

- **Never** `git subtree push` from here. App-shell modifications stay in proto-kit.
- **Never** edit under `app-shell/*` while on `main`. On `main`, these are submodules — edits happen only on project branches.
- Both upstream remotes are configured with `pushurl = no-push` as a second line of defence.
