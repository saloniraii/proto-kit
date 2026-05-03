# Flow — Sync rev with its project branch

Pulls changes from `origin/p/<project>` into the current rev branch. Used when the project branch has moved ahead (e.g., another rev was merged) and you want to bring your own rev up to date.

**User says:** "sync my rev with the project branch," "pull in the project branch," "bring the project branch in."

## Steps

1. Confirm we're on a `rev/<project>/<user>/<rev>` branch; derive `<project>`.
2. `git fetch origin`.
3. `git merge origin/p/<project>`.
4. If conflicts, stop and report.
5. `git push`.

## Success criteria

- Rev branch includes all commits that were on `origin/p/<project>` at fetch time
- No unintended rewriting of rev-branch history (we merge, not rebase, to preserve the rev's own commits unchanged)

## Common failures

- **Conflicts in `app-shell/*`** — the project branch may have refreshed the app shell from upstream since the rev branched. Surface each conflict; let the user resolve.
- **User is on the project branch instead of a rev** — refuse; this flow only makes sense on a rev. Offer to run the project-branch equivalent instead (which is just `git pull --rebase`).
