# Flow — Pull latest

Fetch and integrate changes from origin into the current branch.

**User says:** "pull latest," "get the latest."

## Steps

1. `git pull --rebase` on the current branch.
2. If conflicts, stop and report — don't try to resolve without direction.

## Success criteria

- Branch is up to date with origin
- No merge commits introduced (we use `--rebase`)

## Common failures

- **Rebase conflicts** — stop and report. Walk the user through resolving each conflict individually; do not invent resolutions.
- **Uncommitted changes block the pull** — ask the user whether to stash, commit, or discard. Stashing is usually the right default for WIP; surface the command so they know where their work went.
