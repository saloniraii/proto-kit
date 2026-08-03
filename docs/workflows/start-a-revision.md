# Sub-flow — Start a revision

Creates a short-lived revision branch off the current project branch.

**Preconditions:** on a project branch (`p/<project>`). Branch naming: **`rev/<project>/<user>/<rev-name>`** (not nested under `p/<project>` — see note below).

## Note on naming

Git's ref storage is filesystem-backed. A branch named `p/<project>` exists as a file at `.git/refs/heads/p/<project>`, which means you cannot also have a ref named `p/<project>/rev/...` — git refuses because a name can't be both a file and a directory.

The convention therefore nests **outside** `p/`: `rev/<project>/<user>/<rev-name>` keeps the structure (you can tell "this is a rev off project `<project>` by user `<user>` called `<rev-name>`" from the branch name alone) without the collision.

## Offer auto-accept mode

Optional for this flow — it's only 2-3 git commands, so the offer is less important. Skip unless the user specifically asks to not be interrupted.

## Steps

1. Derive `<user>` from `git config user.email` (local-part before `@`). If empty or contains non-slug characters, ask the user for a short slug.
2. Prompt the user for `<rev-name>` if not supplied (free-form, kebab-case recommended).
3. `git pull --rebase` on the project branch first.
4. `git switch -c rev/<project>/<user>/<rev-name>`.
5. **Pin the PR base.** Write the `gh-merge-base` git config so any future `gh pr create` on this rev targets the right project branch, not `main`:
   ```
   git config "branch.rev/<project>/<user>/<rev-name>.gh-merge-base" "p/<project>"
   ```
   Without this, `gh pr create` with no `--base` flag would fall back to the repo default (`main`), which is the rev→main PR bug we're preventing. The `open-pr.md` flow always passes `--base` explicitly too; this config is the safety net for any invocation that might bypass the flow.
6. Ask: "Do you want me to publish this rev branch now, or wait until your first commit?"
   - Publish now → `git push -u origin rev/<project>/<user>/<rev-name>`
   - Wait → leave local-only; commit+push flow will push when invoked.
7. Update `.claude/execute-state.yaml`: `current_rev: "rev/<project>/<user>/<rev-name>"`.

## Success criteria

- Branch name follows `rev/<project>/<user>/<rev-name>` convention (not `p/<project>/rev/...`)
- User is on the rev branch
- `<user>` derivation matched the user's email (or the user supplied an override)
- `.claude/execute-state.yaml` reflects the new current_rev
- `git config branch.rev/<project>/<user>/<rev-name>.gh-merge-base` returns `p/<project>` — verify with `git config --get "branch.$(git symbolic-ref --short HEAD).gh-merge-base"`

## Common failures

- **Email-derived `<user>` has characters not safe as a branch segment** (dots, plus signs, etc.) — strip or prompt. "first.last@salesforce.com" → "first-last" after sanitizing.
- **User has uncommitted changes on the project branch** — stop and ask whether to stash, commit, or discard before creating the rev branch.
