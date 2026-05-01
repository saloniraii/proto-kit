# Getting started

This repo is driven through Claude prompts. The raw git commands exist but you shouldn't need to run them yourself.

## One-time setup

1. Install the Claude Code CLI.
2. Authenticate `gh` against the internal GHE host:
   ```bash
   export GH_HOST=git.soma.salesforce.com
   gh auth status
   ```
3. Clone with submodules (when you're ready to work on `main`) or without (when you're only going to be on a project branch):
   ```bash
   gh repo clone scg-design-engineering/proto-kit -- --recurse-submodules
   cd proto-kit
   ```
4. Open the repo with Claude. Claude will automatically pick up the `CLAUDE.md` at the repo root, which defines the named flows.

## First flows you'll use

Inside Claude, say things like:

- **"Start a new project called `<name>`"** — forks `main` into `p/<name>`, converts app-shell submodules to subtrees, seeds scaffolding from `_template/`, publishes the branch.
- **"Start a rev named `<rev-name>`"** — creates a revision branch off the current project branch, following the `p/<project>/rev/<user>/<rev-name>` naming convention.
- **"Commit and push"** — stages your current changes, proposes a commit message, and pushes.
- **"Open a PR"** — opens a PR from your revision branch into its project branch.
- **"Mark this project ready for review"** — flips `project.yaml` status and triggers launchpad to build and launch the prototype.

For the full list and exact semantics, see `CLAUDE.md` at the repo root.

## Prerequisites reference

- macOS or Linux
- `git >= 2.30` (for reliable `git subtree` behaviour)
- `gh` CLI authenticated against `git.soma.salesforce.com`
- Node.js `<placeholder — version range once app shells land>`
- Claude Code CLI

## What NOT to do

- Don't open a PR from a `p/*` branch into `main`. Project branches are permanent prototypes; they never reconcile.
- Don't force-push a `p/<project>` branch. They are append-only.
- Don't `git subtree push` anything under `app-shell/`. App-shell modifications stay in proto-kit.
- Don't hand-edit `app-shell/*` while on `main`. On `main`, app shells are submodules — edits belong on project branches.

The `CLAUDE.md` flows refuse all of these, but if you're running raw git: you're on your own.

## Where to look next

- `../README.md` — repo goals, layout, branching model
- `../CLAUDE.md` — Claude-mediated flows and hard rules
- `../_template/README.md` — what gets copied into new project branches
- `../app-shell/README.md` — submodule vs subtree pattern, why the dir is empty on `main` right now
