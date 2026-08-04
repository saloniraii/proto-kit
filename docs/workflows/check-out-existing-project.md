# Sub-flow — Check out existing project

Switches to an existing `p/<name>` branch and orients the user.

**Preconditions:** `origin/p/<name>` exists.

## Steps

1. `git switch p/<name>` (git creates a local tracking branch if it's not already local).
2. `git pull --rebase`.
3. **Sanity check:** `app-shell/lex-slds/`, `app-shell/slack/`, `app-shell/ms-teams/`, and `app-shell/spiff/` should contain real tree content (not empty, not submodule gitlinks). If any is empty or a gitlink, something's wrong with the project branch — stop, tell the user, and ask whether to inspect.
4. Read `project.yaml`. Show a summary: name, owner, status, last updated.
5. Check `git branch -r` for any existing rev branches on this project — if so, list them (format: `rev/<project>/<user>/<rev-name>`).
6. Ask: "What would you like to do?
   - (a) Start a new revision branch
   - (b) Continue an existing rev (if any listed)
   - (c) Make changes directly on the project branch (rarely — usually you want a rev)
   - (d) Just browse — I'll leave you here"
7. Route.
8. Update `.claude/execute-state.yaml`: `current_project: "p/<name>"`.

## Success criteria

- User is on the project branch with up-to-date content
- User has a clear picture of project status and existing revs
- Next action is determined by user choice, not assumed

## Common failures

- **`git switch` fails because of uncommitted changes on the current branch** — stop and ask the user whether to stash, commit, or discard. Don't silently move past uncommitted work.
- **Project branch was created outside the Create-new-project flow and has wrong structure** — surface at step 3. Don't try to "fix" it automatically.
