# Flow — Open a PR

Opens a pull request from the current rev branch into its project branch.

**User says:** "open a PR," "PR this."

## Steps

1. Confirm current branch matches `rev/<project>/<user>/<rev>`.
2. Run `gh pr create --base p/<project> --head rev/<project>/<user>/<rev> --fill`.
3. **Refuse** if the derived base would be `main` and the head is a `p/*` branch.
4. Report the PR URL.

## Never delete branches on merge

When the PR is eventually merged (by the user via GHE UI or `gh pr merge`), **do not** include `--delete-branch` in any merge command. Revision branches are named design artifacts — they stay around after merge for discoverability and launchpad indexing. If the user merges via `gh pr merge` from this repo, pass `--squash` (or `--merge`, depending on preference) but NOT `--delete-branch`.

See CLAUDE.md hard rule #6.

## Hard rule

Revision branches open PRs **into their project branch only**. Never into `main`. Project branches never open PRs at all — they're permanent prototypes.

If the user asks to open a PR from a `p/<project>` branch into `main`, refuse and explain: project branches are permanent prototypes that don't reconcile to `main`. Point them at the "mark this project ready for review" flow (once specced) if they want leadership to see the prototype.

## Success criteria

- PR URL returned, base is `p/<project>`, head is the current rev
- Title and body are plain — no attribution footer

## Common failures

- **`gh` not authed against `git.soma.salesforce.com`** — should have been caught by Layer 1 at session start. If it surfaces here, point the user at the remediation.
- **Remote branch missing** — if the rev was created with "wait to publish," the push happens first. Offer to push and open the PR in one step.
- **PR already exists for this head** — report the existing PR URL instead of failing.
