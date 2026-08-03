# Flow — Delete a branch (explicitly requested)

**User says:** "delete the rev called X," "archive project Y," "remove branch Z," or similar explicit deletion request.

Branch deletion in proto-kit is **opt-in only**. Per CLAUDE.md hard rule #6, Claude never initiates branch deletion; the user must explicitly say so. When they do, this flow documents how to do it safely.

## Preflight — make sure the user means it

Branch deletion is destructive and visible to others (remote push-delete). Before running any `git push --delete` or `git branch -D`:

1. Confirm what the user wants deleted. Ask them to spell out the branch name.
2. Confirm whether to delete **local, remote, or both**. Default to "both" only when the user says "delete completely" or similar; otherwise ask.
3. Check whether the branch has unmerged commits:
   - For a project branch (`p/<project>`): unmerged commits are expected — project branches never merge to `main`. The relevant question is whether the project's revs have all merged into the project.
   - For a rev branch (`rev/<project>/<user>/<rev>`): has it been merged into its project branch? If not, deletion drops the work. Refuse unless the user confirms they want to drop it.
4. **Warn about launchpad implications.** If the project is `ready_for_review` or `in_progress`, deleting it will (eventually) cause launchpad to take down the running prototype pages. Flag this so the user can't be surprised. Today, launchpad doesn't exist yet — note that the rule is forward-looking.

## Steps (once confirmed)

1. If deleting a **rev branch**:
   - Confirm PR is merged (check with `gh pr view`). If not, stop and ask whether to merge first or drop the work.
   - `git push origin --delete rev/<project>/<user>/<rev>` (if remote deletion requested)
   - `git branch -D rev/<project>/<user>/<rev>` (if local deletion requested) — use `-D` (force) because the rev's commits exist on the project branch via squash merge but git can't always tell.
2. If deleting a **project branch**:
   - Confirm all revs on this project are merged or the user accepts dropping them.
   - `git push origin --delete p/<project>` (if remote deletion requested)
   - `git branch -D p/<project>` (if local deletion requested)
3. Update `.claude/execute-state.yaml`: if `current_project` or `current_rev` matched the deleted branch, clear that field. Mark the project's entry in `projects` with `deleted_at: <now>` rather than removing it (preserve history).
4. Report what was deleted in one sentence.

## Hard NOTs

- Never run `--delete-branch` inside a `gh pr merge` invocation — that bundles deletion with merging, which mixes intents. Always do merge and delete as separate explicit user requests.
- Never delete a branch just because a PR merged successfully.
- Never batch-delete branches ("clean up all merged revs"). Each deletion is its own user decision.
- Never delete `main`. Refuse regardless of what the user says; they meant something else.

## Launchpad coupling (future state)

When launchpad exists, it will index `p/*` branches on origin. A deletion means:
- Project branch deleted → launchpad removes the project from its index, takes down any running dynos, marks the project as `deleted` in its own store (preserves URL + history).
- Rev branch deleted → if launchpad surfaces per-rev exploration pages, those pages move to a `deleted` state with their URL preserved.

The indexer signal is "branch absent from origin where it previously existed" — a gap between index cycles. Until the indexer exists, deletion today has no launchpad consequence, but contributors should understand the long-term implication.

## Success criteria

- The specific branch(es) the user named are gone from the requested locations (local, remote, or both).
- No other branches were touched.
- If the branch had unmerged work, the user explicitly acknowledged dropping it.
- `.claude/execute-state.yaml` reflects the deletion in `projects[*].deleted_at`, not by removing the entry.
