# Sub-flow — Create new project

Creates a new `p/<name>` branch off `main`, converts the app-shell submodules to subtrees, seeds scaffolding, and publishes.

**Preconditions:** `origin/p/<name>` does not exist; user has confirmed creating new.

## Offer auto-accept mode first

Before running the sequence, offer:

> "This will run about 10 git commands in a row to set up the project. Want me to switch to auto-accept edits mode so I don't interrupt you for each step? I'll switch back when it's done."

- If yes → flip into auto-accept-edits mode; proceed.
- If no → proceed anyway, but expect to approve each command.

## Steps

1. `git switch main`; `git pull --rebase origin main`.
2. `git switch -c p/<name>`.
3. **De-submodule the app-shells:**
   - `git submodule deinit -f app-shell/coreapp-default app-shell/slack`
   - `git rm app-shell/coreapp-default app-shell/slack`
   - `git rm -f .gitmodules` (**required** — the previous `git rm` leaves `.gitmodules` empty but still tracked, which falsely signals "this repo uses submodules")
   - `rm -rf .git/modules/app-shell` (shell command, removes cached submodule metadata)
   - Commit: `"p/<name>: remove app-shell submodules (prep for subtree)"`
4. **Subtree-add from upstream remotes** (Layer 2 already added the remotes):
   - `git subtree add --prefix=app-shell/coreapp-default coreapp-default-upstream main --squash`
   - `git subtree add --prefix=app-shell/slack slack-upstream main --squash`
5. **Seed scaffolding from `_template/`:**
   - `cp _template/project.yaml ./project.yaml` (overwrites `main`'s template manifest)
   - `cp -r _template/mock-data ./mock-data`
   - `cp -r _template/configs ./configs`
   - Prompt the user for project metadata:
       - description (one paragraph: what is this prototype exploring, and why?)
       - owner email (default: `git config user.email`)
       - team members (comma-separated or none)
   - Fill into `project.yaml`: `name`, `owner`, `team`, `created` (today's date), `updated` (today's date), `status: draft`, `description`.
6. Stage (by path, not `-A`) and commit: `"p/<name>: seed project scaffolding"`.
7. `git push -u origin p/<name>`.
8. Update `.claude/execute-state.yaml`: `current_project: "p/<name>"`, add entry to `projects`.
9. **Flip auto-accept-edits mode back off** if you turned it on.
10. Tell the user: "Project `p/<name>` is ready. You can start making changes now, or say 'start a revision' to open a topic branch."

## Success criteria

- `app-shell/coreapp-default/` and `app-shell/slack/` contain real tree content (mode 100644 files, not 160000 gitlinks)
- `.gitmodules` does not exist on this branch
- `project.yaml` is filled in (no remaining `<placeholder>` values)
- Branch exists on both local and origin; user is on the branch
- `.claude/execute-state.yaml` has `current_project: "p/<name>"`

## Common failures

- **`git rm` refuses to remove `.gitmodules` because it has staged changes** — the `git rm -f .gitmodules` step with `-f` handles this. If the flow skips the force flag, expect an error.
- **`git subtree add` says "prefix already exists"** — means step 3 didn't fully remove the submodule working tree. Check `ls app-shell/` after step 3; should only see `README.md` and no subdirs.
- **User wants a project name that collides with a rev branch** — should have been caught by the parent flow (work-on-project.md) with close-match detection, but worth re-checking. Rev branches live under `rev/<project>/…`, not `p/<project>/…`, so this specific collision shouldn't happen with the current naming conventions.
