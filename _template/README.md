# `_template/`

Scaffolding copied into a new project branch by the **Start a new project** flow (see `CLAUDE.md` at the repo root).

When a contributor runs that flow:

1. The branch `p/<project>` is forked from `main`.
2. Files here are copied up to the repo root of the new branch.
3. Submodules under `app-shell/` are converted to subtrees.
4. The contributor fills in `<placeholder>` values in the copied `project.yaml`.

## Contents

| Path | Role on main | Role on `p/<project>` after scaffold |
|---|---|---|
| `_template/project.yaml` | Canonical template manifest | Copied to `./project.yaml` |
| `_template/mock-data/` | Placeholder for seed mock data | Copied to `./mock-data/` |
| `_template/configs/` | Placeholder for env/config stubs | Copied to `./configs/` |

**On `main`, `_template/` is the source of truth.** On project branches, `_template/` is removed after the contents have been hoisted to the repo root — project branches keep only the filled-in copies.
