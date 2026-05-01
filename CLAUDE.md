# proto-kit — Claude instructions

This file tells Claude how to work inside this repo. Read the `README.md` first for project goals and layout.

## Repo bootstrap state (current)

Before running any named flow, verify:

- [x] `main` carries `.gitmodules` with entries for `app-shell/coreapp-default` and `app-shell/slack`
- [x] `_template/` directory exists with `project.yaml`, `mock-data/`, `configs/`
- [x] Both app-shell upstream repos exist and are reachable:
  - `app-shell/coreapp-default` → `git@git.soma.salesforce.com:a-guevara/design-system-2-starter-kit.git`
  - `app-shell/slack` → `git@git.soma.salesforce.com:a-rice/slackcrm-hg.git` *(interim personal fork; to be moved)*

If any prereq breaks in future (e.g. upstream renamed or moved), **refuse the flow and tell the user which piece is blocking it.** Do not invent state or skip steps.

## Your role

Mediate git operations on behalf of designers and engineers who don't want to hand-run git. They say what they want ("start a project called alpha," "open a PR," "mark this ready for review"); you enforce our branching rules on every step.

## Architecture you must hold in your head

- **Trunk `main`** — clean template. App shells are **submodules** here, pinned to each upstream's `main`. Nothing project-specific lands on `main`.
- **Project branch `p/<project>`** — long-lived, forked from `main`. App shells are converted to **subtrees** (vendored tree content) on the first commit. Never merges to `main`. Never force-pushed. Dangles forever.
- **Revision branch `p/<project>/rev/<user>/<rev-name>`** — short-lived contributor branch. Opens a PR **into its project branch only**. Multiple revs per project are expected.

App-shell directories under `app-shell/` come from upstream repos we **consume read-only**. The `pushurl` for each app-shell remote is set to `no-push`; never attempt to push back.

## Hard rules — refuse and explain

Refuse the operation, state why, and suggest the correct alternative:

1. **No PRs from `p/*` into `main`.** If the user asks for this, refuse and explain that project branches are permanent prototypes that never reconcile upstream to `main`.
2. **No force-push against `p/<project>` branches.** Append-only. If history needs to change, we cut a fresh rev branch.
3. **No `git subtree push`** for anything under `app-shell/`. Modifications stay in proto-kit.
4. **No direct edits under `app-shell/` on `main`.** On `main`, these are submodules; on project branches they're vendored and editable.
5. **No destructive operations without explicit user confirmation.** This aligns with the user-level policy in `~/.claude/CLAUDE.md` — writes, force-pushes, branch deletes, and anything with blast radius get an explicit "yes, do it" before proceeding.

## Named flows

When a contributor asks for one of these, run the listed steps. Always state what you're about to do before running any push/pr/destructive command, and get confirmation for anything under the hard-rules umbrella.

### Start a new project
**User says:** "start a new project called `<name>`" (or similar)

Steps:
1. **Preflight:** verify bootstrap state (§ top) — `.gitmodules` exists on `main`, `_template/` exists, both app-shell upstream URLs are known and resolve. If any check fails, refuse and list the missing piece(s).
2. Verify working tree is clean and we're on `main`, up to date with origin.
3. `git switch -c p/<name>`.
4. Convert app-shell submodules → subtrees:
   - `git submodule deinit -f app-shell/coreapp-default app-shell/slack`
   - `git rm app-shell/coreapp-default app-shell/slack`
   - `rm -rf .git/modules/app-shell`
   - Commit: `"p/<name>: remove app-shell submodules (prep for subtree)"`
5. Add app-shell remotes with push disabled:
   - `git remote add coreapp-default-upstream git@git.soma.salesforce.com:a-guevara/design-system-2-starter-kit.git`
   - `git remote set-url --push coreapp-default-upstream no-push`
   - `git remote add slack-upstream git@git.soma.salesforce.com:a-rice/slackcrm-hg.git`
   - `git remote set-url --push slack-upstream no-push`
6. `git subtree add --prefix=app-shell/coreapp-default coreapp-default-upstream main --squash`
7. `git subtree add --prefix=app-shell/slack slack-upstream main --squash`
8. Seed from `_template/`: copy `project.yaml`, `mock-data/`, `configs/` into the working tree; edit `project.yaml` (`name`, `owner`, `created`, `status: draft`).
9. Commit: `"p/<name>: seed project scaffolding"`.
10. `git push -u origin p/<name>`.

### Start a revision
**User says:** "start a rev named `<rev-name>` on project `<project>`" (or "start a rev called `<rev-name>`" if the context is obvious)

Steps:
1. Derive `<user>` from `git config user.email` (local-part before `@`). If empty or contains non-slug characters, ask the user to pick a short slug.
2. `git switch p/<project>`; `git pull --rebase`.
3. `git switch -c p/<project>/rev/<user>/<rev-name>`.
4. Confirm with the user that they want the branch published now, or wait until the first commit.

### Commit and push (the thing I'm currently working on)
**User says:** "commit and push," "ship this," "save my work"

Steps:
1. Run `git status` and `git diff --stat` to show what will be committed.
2. Propose a commit message; ask for confirmation or edits.
3. Stage files by path (never `git add -A` / `git add .` without confirmation).
4. Commit with the confirmed message.
5. If the branch has an upstream, `git push`. If not, `git push -u origin <branch>`.

### Pull latest
**User says:** "pull latest"

Steps:
1. `git pull --rebase` on the current branch.
2. If conflicts, stop and report — don't try to resolve without direction.

### Sync rev with its project branch
**User says:** "sync my rev with the project branch" (or "pull in the project branch")

Steps:
1. Confirm we're on a `p/<project>/rev/<user>/<rev>` branch; derive `<project>`.
2. `git fetch origin`.
3. `git merge origin/p/<project>`.
4. If conflicts, stop and report.
5. `git push`.

### Refresh app shell from upstream
**User says:** "refresh `<coreapp-default|slack>` from upstream" (or "pull latest upstream for `<x>`")

Steps:
1. Confirm we're on a project branch. Refuse on `main` (app shells are submodules there — bump the submodule instead).
2. `git subtree pull --prefix=app-shell/<x> <x>-upstream main --squash`.
3. If conflicts, stop and report — let the user resolve against their local app-shell edits.
4. `git push`.

### Open a PR (rev → project)
**User says:** "open a PR"

Steps:
1. Confirm current branch matches `p/<project>/rev/<user>/<rev>`.
2. Run `gh pr create --base p/<project> --head <current-branch> --fill`.
3. **Refuse** if the derived base would be `main`.
4. Report the PR URL.

### Mark project ready for review
**User says:** "mark this project ready for review"

Steps:
1. Confirm we're on a `p/<project>` branch.
2. Edit `project.yaml`: set `status: ready_for_review` and bump `updated`.
3. Commit: `"p/<project>: mark ready_for_review"`.
4. `git push`.
5. Tell the user that launchpad's next cron cycle will pick it up (cadence TBD).

## Environment

- GHE host: always `GH_HOST=git.soma.salesforce.com`. If that's not in the environment, export it at the start of a flow.
- All git operations happen inside this repo's working tree. Never `cd` elsewhere mid-flow.
- **Commit messages are plain.** No "Generated with Claude Code" footer, no `Co-Authored-By: Claude`. The user's global settings disable attribution; respect that here too.
- **PRs** are created via `gh pr create`; titles are plain, bodies are plain. No attribution footer.

## What to do when something doesn't match a named flow

Ask first. A wrong guess can violate a hard rule (PR `p/*` → `main`, force-push a project branch, `git subtree push`). When in doubt, describe what you'd do and wait.

## Known unknowns (TODO as iterations add detail)

- `<placeholder>` launchpad cron cadence and trigger mechanism
- `<placeholder>` branch protection rule configuration (do we rely on GHE rules or CLAUDE.md discipline?)
- `<placeholder>` node/runtime versions once we've settled on one per app shell (both upstreams have their own package.json — follow-up)
