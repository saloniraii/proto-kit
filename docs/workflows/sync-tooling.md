# Flow — Sync tooling from main

Brings proto-kit's **tooling** — Claude routing rules, workflow docs, templates, hooks, and
shared settings — from `main` onto the current project or rev branch, **without ever touching
`app-shell/`**.

Use this when a project branch was forked *before* a new flow or fix landed on `main` (for
example, a brand-new `publish-preview` flow). Until the tooling is synced, the new flow won't
route or run on that branch, because the branch's `CLAUDE.md` and `docs/workflows/` are a stale
snapshot from fork time.

**User says:** "sync tooling," "sync tools," "update the tooling," "get the latest flows,"
"pull in the latest proto-kit tooling," "update this project with the latest tooling,"
"my flows are out of date."

> **Not** the same as [pull-latest.md](pull-latest.md) ("pull latest" / "get the latest"), which
> syncs *this* branch with *its own* remote — i.e. teammates' **content** changes. This flow
> pulls **tooling** from `main`.

## Why a plain merge from `main` does not work

`main` carries the app-shells as **submodule gitlinks** plus a `.gitmodules` file. A project
branch carries the same paths as **vendored subtree file-trees** with `.gitmodules` deleted. A
`git merge main` (or `git pull origin main`) collides head-on at `app-shell/*` (gitlink-vs-tree)
and at `.gitmodules` (modify-vs-delete) — the submodule↔subtree boundary biting.

So we never merge. We **path-scoped checkout** only the tooling paths and never name
`app-shell/` or `.gitmodules`. No collision is possible because git only touches the paths we
list explicitly.

## Preconditions

- On a `p/<project>` or `rev/<project>/<user>/<rev>` branch. On `main` → refuse (`main` *is* the
  source of tooling).
- Clean working tree (`git status --porcelain` empty). If dirty → stop and ask the user to
  commit or stash first; the checkout would overwrite uncommitted edits to tooling files.

## Steps

1. `git fetch origin main`.
2. **Preview the delta** so the user sees what is about to change:
   ```
   git diff --stat HEAD origin/main -- CLAUDE.md docs/ _template/ .claude/hooks/ .claude/settings.json .gitignore
   ```
   If empty → report "Tooling is already up to date with main." and stop.
3. **Path-scoped checkout** — the safe move; never names `app-shell/` or `.gitmodules`:
   ```
   git checkout origin/main -- CLAUDE.md docs/ _template/ .claude/hooks/ .claude/settings.json .gitignore
   ```
4. Show `git status` so the user sees exactly which tooling files were updated/added.
5. Commit (plain message, no attribution footer):
   ```
   git commit -m "Sync proto-kit tooling from main"
   ```
6. Push to the branch's **own** upstream — never `main`, never `gh-pages`:
   `git push` (or `git push -u origin <branch>` if there's no upstream yet). This is a normal
   additive commit; it is **not** a force-push, so it does not violate hard rule #2.
7. Append a `recent_flows` entry in `.claude/execute-state.yaml`.

## Scope — what syncs, what is left alone

**Synced from `main`:** `CLAUDE.md`, `docs/` (all workflow docs + engineering-reference),
`_template/` (project template + the `gh-pages-wrapper/` landing-page templates),
`.claude/hooks/`, `.claude/settings.json`, `.gitignore`.

**Never touched:** `app-shell/*` (submodule↔subtree boundary), `.gitmodules`, your root
`project.yaml` / `mock-data/` / `configs/` (your project's own seeded content — `main` doesn't
have these at root anyway), and the gitignored `.claude/execute-state.yaml` /
`.claude/settings.local.json` (per-clone state + personal overrides).

## Success criteria

- The named tooling paths now match `origin/main`; `app-shell/` and the project's `project.yaml`
  are untouched.
- One plain commit on the project/rev branch — no merge commit, no force-push, no PR.
- Flows newly added on `main` (e.g. `publish-preview`) now route and run on this branch.

## Common failures / limits

- **Dirty working tree** — refuse; ask the user to commit or stash first.
- **Additive only.** This updates and adds tooling files; it does **not** delete a flow file that
  was *removed* on `main` (a pathspec checkout never prunes). Rare. If a renamed flow leaves a
  stale duplicate behind, remove the old file by name and re-commit.
- **A branch that locally customized tooling** — those local edits get replaced by `main`'s
  (project branches aren't meant to customize tooling). The step-2 diff is the early warning;
  stop and confirm if the user is surprised by what it shows.
