# Workflows

Detailed procedures for each Claude-mediated flow in proto-kit. CLAUDE.md at the repo root is a thin router; when a flow is invoked, Claude reads the corresponding file here.

## Primary entry point

- **[work-on-project.md](work-on-project.md)** — the single user-facing verb. Routes to sub-flows based on intent and repo state.

## Project lifecycle sub-flows

- **[create-new-project.md](create-new-project.md)** — fork `main` into a new `p/<name>` branch, convert submodules to subtrees, seed scaffolding
- **[check-out-existing-project.md](check-out-existing-project.md)** — switch to an existing project branch, orient the user
- **[start-a-revision.md](start-a-revision.md)** — create a `rev/<project>/<user>/<rev-name>` branch off the project branch

## Everyday development flows

- **[commit-and-push.md](commit-and-push.md)** — save changes to the current branch
- **[pull-latest.md](pull-latest.md)** — integrate origin changes into current branch
- **[sync-rev-with-project-branch.md](sync-rev-with-project-branch.md)** — pull project-branch changes into a rev
- **[open-pr.md](open-pr.md)** — open a PR from a rev into its project branch
- **[delete-branch.md](delete-branch.md)** — delete a rev or project branch (opt-in only; never automatic)

## Helpers

- **[layer-2-clone-readiness.md](layer-2-clone-readiness.md)** — idempotent bootstrap every flow runs silently
- **[remediation.md](remediation.md)** — Layer 1 failure → canonical Salesforce setup guidance

## Not yet specified

- **Refresh app shell from upstream** — awaiting spec. See CLAUDE.md for current stub.
- **Mark project ready for review** — awaiting spec. See CLAUDE.md for current stub.

## Branch naming reference

| Kind | Convention | Example |
|---|---|---|
| Project | `p/<project>` | `p/alpha` |
| Revision | `rev/<project>/<user>/<rev-name>` | `rev/alpha/sbutterfield/auth-flow` |
| Steward | `u/<user>` or `bootstrap/<topic>` | `u/sbutterfield`, `bootstrap/initial-scaffolding` |

**Note:** revisions intentionally use the top-level `rev/` prefix, not `p/<project>/rev/...`. Git's filesystem-backed ref storage refuses a ref whose path is a prefix of an existing ref, so `p/alpha` as a branch means you can't have `p/alpha/rev/...` as another branch.
