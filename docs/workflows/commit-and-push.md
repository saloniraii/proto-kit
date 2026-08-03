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

## Hard NOT — do not open a PR

Per hard rule #9, `commit-and-push` is **only** commit and push. Do not call `gh pr create` from this flow, ever, regardless of how the user phrases their request.

Phrases that commonly confuse this boundary:
- "ship this" → commit + push only. If they wanted a PR, they'd say so.
- "push my changes to my revision branch" → push only. The "to my revision branch" part is just clarifying which branch the push goes to; it is not a request to PR.
- "save my work" / "check this in" → commit + push only.

If the user explicitly says "open a PR" or "PR this" in a **separate** request, that's when [open-pr.md](open-pr.md) runs. Not before, not as a follow-up to commit-and-push.

## Don't run from inside app-shell

Per hard rule #8, if your cwd is under `app-shell/slack/`, `app-shell/lex-slds/`, `app-shell/ms-teams/`, or `app-shell/spiff/`, `cd` back to the proto-kit root before running this flow. The app-shell directories have their own `CLAUDE.md` / `AGENTS.md` files that load automatically based on cwd; running from the root ensures proto-kit's rules take precedence.

## Success criteria

- Only the files the user expects are staged (shown before committing)
- Commit message is plain — no "Generated with Claude Code" footer, no `Co-Authored-By: Claude`
- Push succeeds; if it would force-push against a protected branch (`p/*`), refuse per hard rules
- No PR was opened (that's a separate flow)

## Common failures

- **Push rejected because remote has new commits** — do NOT auto-pull. Stop and ask the user; pull-rebase is a separate decision.
- **User is on `main` trying to commit directly** — refuse; `main` is template-only. Ask what project branch they meant.
- **Binary files / unusually large diff** — confirm with the user before staging.
