# Flow — Commit and push

Save the user's current work to the current branch.

**User says:** "commit and push," "ship this," "save my work," "check this in."

## Steps

1. Run `git status` and `git diff --stat` to show what will be committed.
2. Propose a commit message; ask for confirmation or edits.
3. Stage files by path (never `git add -A` / `git add .` without confirmation).
4. Commit with the confirmed message.
5. If the branch has an upstream, `git push`. If not, `git push -u origin <branch>`.
6. Append an entry to `recent_flows` in `.claude/execute-state.yaml`.

## Success criteria

- Only the files the user expects are staged (shown before committing)
- Commit message is plain — no "Generated with Claude Code" footer, no `Co-Authored-By: Claude`
- Push succeeds; if it would force-push against a protected branch (`p/*`), refuse per hard rules

## Common failures

- **Push rejected because remote has new commits** — do NOT auto-pull. Stop and ask the user; pull-rebase is a separate decision.
- **User is on `main` trying to commit directly** — refuse; `main` is template-only. Ask what project branch they meant.
- **Binary files / unusually large diff** — confirm with the user before staging.
