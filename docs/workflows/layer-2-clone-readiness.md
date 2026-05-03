# Helper — Layer 2 clone readiness

A lightweight sanity check that we're inside a valid proto-kit clone. Called at the start of any git-touching flow. Silent on success.

## Steps

1. Confirm `git rev-parse --show-toplevel` matches the current working directory (or is a parent). If not, refuse and tell the user we're not in a git repo.
2. Confirm `CLAUDE.md` exists at the repo root. If not, we're not in proto-kit — refuse.
3. Return OK.

That's it. Layer 2 does **not** configure remotes, initialize submodules, or set pushurl.

## Why it's minimal

`main` is a clean template. The user never edits anything on `main` — they immediately fork into a project branch. Any bootstrap work (adding upstream remotes, initializing submodules, setting `pushurl=no-push`) is **project-branch specific** and lives inside the sub-flow that needs it:

- **Create new project** — sets up remotes, de-submodules, subtree-adds (see [create-new-project.md](create-new-project.md))
- **Check out existing project** — the vendored subtree content is already on the branch; no submodule work needed (see [check-out-existing-project.md](check-out-existing-project.md))
- **Refresh app shell from upstream** — needs the upstream remote; adds it idempotently if missing (spec pending)
- **Commit and push, pull latest** — don't touch submodules or upstreams; Layer 2's minimal check is all they need

This keeps `main` pristine on the user's clone — no `.git/config` pollution, no initialized submodule working trees — until they actually start a project.

## Execution state

Layer 2 no longer writes `clone_bootstrapped_at`. Bootstrap state is now implicit in "are we on a project branch with vendored subtrees" — which the project-branch sub-flows verify directly, not by reading a cached flag.

The field remains in `.claude/execute-state.yaml` for backward compatibility during transition; treat it as vestigial.
