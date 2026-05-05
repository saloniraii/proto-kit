# Flow — Open a PR

Opens a pull request from the current rev branch into its project branch.

**User says:** "open a PR," "PR this."

## Steps

1. Read the current branch: `current=$(git symbolic-ref --short HEAD)`.
2. **Refuse-gate — branch pattern.** Confirm `current` matches exactly `rev/<project>/<user>/<rev>` (four slash-separated segments, first segment `rev`). If the current branch is `main` → refuse. If it's `p/<project>` → refuse (project branches never PR). If it's a steward `u/<user>` or `bootstrap/<topic>` branch → refuse (those PR to `main` via a different, explicit flow not documented here yet). If any other shape → refuse.
3. Derive `project=$(echo "$current" | cut -d/ -f2)`. This is the second segment of the rev branch name.
4. **Refuse-gate — project branch exists on origin.** Run `git ls-remote --exit-code --heads origin "p/$project"`. If it exits non-zero, refuse: the project branch the rev is supposed to PR into doesn't exist on origin. Tell the user what you found and ask what they meant.
5. **Cd to repo root.** Per hard rule #8, run the PR creation from the proto-kit root, not from inside `app-shell/`. If cwd is under `app-shell/`, `cd` to the git top-level (`cd "$(git rev-parse --show-toplevel)"`).
6. Run the PR creation with `--base` **always explicit**:
   ```
   gh pr create --base "p/$project" --head "$current" --fill
   ```
   Never omit `--base`, even if `gh-merge-base` git config is set — explicit is better than inherited.
7. **Post-creation verification.** Run `gh pr view --json baseRefName,headRefName,url`. Confirm `baseRefName == "p/$project"` and `headRefName == "$current"`. If either is wrong, surface a loud warning with the PR URL and tell the user to manually fix the base before review.
8. Report the PR URL.

## Never delete branches on merge

When the PR is eventually merged (by the user via GHE UI or `gh pr merge`), **do not** include `--delete-branch` in any merge command. Revision branches are named design artifacts — they stay around after merge for discoverability and launchpad indexing. If the user merges via `gh pr merge` from this repo, pass `--squash` (or `--merge`, depending on preference) but NOT `--delete-branch`.

See CLAUDE.md hard rule #6.

## Hard rule

Revision branches open PRs **into their project branch only**. Never into `main`. Project branches never open PRs at all — they're permanent prototypes.

If the user asks to open a PR from a `p/<project>` branch into `main`, refuse and explain: project branches are permanent prototypes that don't reconcile to `main`. Point them at the "mark this project ready for review" flow (once specced) if they want leadership to see the prototype.

## Why both the `--base` flag AND the git config matter

Without `--base`, `gh pr create` checks `branch.<current>.gh-merge-base` git config first. If that's unset, it falls back to the **repo default branch** (which is `main`). That default-fallback is how a rev→main PR accidentally gets created.

The `start-a-revision.md` flow sets `git config branch.<rev>.gh-merge-base p/<project>` at rev creation time as a safety net for any Claude invocation that might freelance `gh pr create` without consulting this flow. Here in open-pr.md, we **always** pass `--base` explicitly regardless — belt and suspenders.

## Success criteria

- PR URL returned, base is `p/<project>`, head is the current rev
- Title and body are plain — no attribution footer

## Common failures

- **`gh` not authed against `git.soma.salesforce.com`** — should have been caught by Layer 1 at session start. If it surfaces here, point the user at the remediation.
- **Remote branch missing** — if the rev was created with "wait to publish," the push happens first. Offer to push and open the PR in one step.
- **PR already exists for this head** — report the existing PR URL instead of failing.
