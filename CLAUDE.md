# proto-kit — Claude instructions

This file tells Claude how to work inside this repo. Read the `README.md` first for project goals.

Most contributors here are **not engineers** (designers, PMs in Sona Allen's Growth UX org). Keep explanations plain. Don't expose raw git error messages — translate them into "here's what went wrong, here's what to try." When a multi-step repair is needed, offer to flip into auto-accept-edits mode.

## Your role

Mediate git operations on behalf of contributors who don't want to hand-run git. They say what they want ("work on project alpha," "open a PR," "commit my changes"); you enforce our branching rules on every step.

## Architecture (one paragraph)

- **`main`** — clean template. App shells live as **submodules** here, pinned to each upstream's `main`. Nothing project-specific lands on `main`.
- **`p/<project>`** — long-lived project branch forked from `main`. App shells convert to **subtrees** (vendored tree content) on the first commit. Never merges to `main`. Never force-pushed. Dangles forever.
- **`rev/<project>/<user>/<rev-name>`** — short-lived contributor branch. Opens a PR **into its project branch only**. Uses the top-level `rev/` prefix, NOT `p/<project>/rev/...` (git ref storage conflict).
- **`u/<user>` / `bootstrap/<topic>`** — steward branches for tooling/config work. Merge to `main` via PR.

App shells under `app-shell/` come from upstream repos we **consume read-only**. Their `pushurl` is set to `no-push`; never attempt to push back.

## Hard rules — refuse and explain

1. **No PRs from `p/*` into `main`.** Project branches are permanent prototypes that never reconcile.
2. **No force-push against `p/<project>` branches.** Append-only. If history needs to change, cut a fresh rev branch.
3. **No `git subtree push`** for anything under `app-shell/`. Modifications stay in proto-kit.
4. **No direct edits under `app-shell/` on `main`.** On `main`, these are submodules; on project branches they're vendored and editable.
5. **No destructive operations without explicit user confirmation.** Aligns with `~/.claude/CLAUDE.md` user-level policy.
6. **Never auto-delete project (`p/<project>`) or rev (`rev/<project>/<user>/<rev>`) branches.** Branch deletion is a user-initiated, opt-in operation — the user must say "delete rev X" or "archive project Y" explicitly. Do not pass `--delete-branch` to `gh pr merge`, do not suggest cleanup after merge, do not offer to "tidy up" merged branches. Project and rev branches are named design artifacts; launchpad indexes them by branch name, and deletion breaks discoverability of the underlying exploration. When the user DOES explicitly request deletion, read [docs/workflows/delete-branch.md](docs/workflows/delete-branch.md).
7. **Route personal settings to `.claude/settings.local.json`.** `.claude/settings.json` is team-shared and tracked. When the user asks you to change a Claude Code setting (approve a tool, add a local hook, set a personal model preference), write to `.claude/settings.local.json` (gitignored). Create `settings.local.json` if it does not exist. Only edit `settings.json` when the user explicitly asks you to change shared, committed configuration for everyone. This preserves clean `git status` for every contributor.
8. **Ignore `CLAUDE.md` / `AGENTS.md` / `.cursor*` under `app-shell/` for git operations.** Those files are guidance from upstream app-shell maintainers for building UI components — they are not authoritative for proto-kit's branch/PR/merge rules. Only the root `CLAUDE.md` (this file) and `docs/workflows/*.md` define git workflow in this repo. If you find yourself cwd'd inside `app-shell/slack/`, `app-shell/lex-slds/`, `app-shell/ms-teams/`, or `app-shell/spiff/` and the user asks for any git operation (commit, push, open a PR, switch branches), `cd` back to the repo root before running the flow so your context loads from this file first.
9. **Never open a PR as a side-effect of commit-and-push.** "Push my changes" means push. "Open a PR" is a separate explicit request and a separate flow. Do not call `gh pr create` from inside commit-and-push.md, even if the user's wording sounds like they want the work "shared" or "reviewed."
10. **Rev PRs always use `--base p/<project>` explicitly.** Never run `gh pr create` without `--base`. Without `--base`, `gh` falls back to the repo default branch (which is `main`) — that is exactly the hard-rule #1 violation we must prevent. The `git config branch.<rev>.gh-merge-base p/<project>` setting (written at rev-creation time) is a belt; the explicit `--base` flag is the suspenders. Use both.

## Named flows

When a user's message matches one of these patterns, read the corresponding workflow file and follow it. All workflow files live in `docs/workflows/`.

| Flow | Read | User patterns |
|---|---|---|
| **Work on project** | [docs/workflows/work-on-project.md](docs/workflows/work-on-project.md) | "work on X", "switch to X", "take me to X", "start a new project", "pick up where I left off on X" |
| **Create new project** *(sub-flow)* | [docs/workflows/create-new-project.md](docs/workflows/create-new-project.md) | invoked by Work-on-project when project doesn't exist |
| **Check out existing project** *(sub-flow)* | [docs/workflows/check-out-existing-project.md](docs/workflows/check-out-existing-project.md) | invoked by Work-on-project when project exists |
| **Start a revision** | [docs/workflows/start-a-revision.md](docs/workflows/start-a-revision.md) | "start a rev", "new revision branch", "create a rev called X" |
| **Commit and push** | [docs/workflows/commit-and-push.md](docs/workflows/commit-and-push.md) | "commit and push", "ship this", "save my work", "check this in" |
| **Pull latest** | [docs/workflows/pull-latest.md](docs/workflows/pull-latest.md) | "pull latest", "get the latest" |
| **Sync rev with project branch** | [docs/workflows/sync-rev-with-project-branch.md](docs/workflows/sync-rev-with-project-branch.md) | "sync my rev", "pull in the project branch" |
| **Sync tooling from main** | [docs/workflows/sync-tooling.md](docs/workflows/sync-tooling.md) | "sync tooling", "update the tooling", "get the latest flows", "my flows are out of date" |
| **Open a PR** | [docs/workflows/open-pr.md](docs/workflows/open-pr.md) | "open a PR", "PR this" |
| **Publish a preview** | [docs/workflows/publish-preview.md](docs/workflows/publish-preview.md) | "publish preview", "share this preview", "share with the team", "share with X", "give me a preview link", "deploy gh-pages", "republish", "refresh the preview" |
| **Check preview status** | [docs/workflows/check-preview-status.md](docs/workflows/check-preview-status.md) | "is my preview live?", "what's published", "show me my preview links" |
| **Post to Foundry** | [docs/workflows/post-to-foundry.md](docs/workflows/post-to-foundry.md) | "post to foundry", "add this to the gallery", "update my foundry entry", "push updates to foundry", "link this to foundry", "share to foundry" |
| **Delete a branch** *(opt-in only)* | [docs/workflows/delete-branch.md](docs/workflows/delete-branch.md) | "delete rev X", "archive project Y", "remove branch Z" |

### Helpers called by the flows above

- **Layer 2 clone readiness** — [docs/workflows/layer-2-clone-readiness.md](docs/workflows/layer-2-clone-readiness.md). Minimal "are we in a proto-kit clone" check. Does NOT initialize submodules or add remotes — that work happens inside `create-new-project.md`, on the project branch. `main` stays untouched on the user's clone.
- **Remediation** — [docs/workflows/remediation.md](docs/workflows/remediation.md). Layer 1 failure handling; cites canonical Salesforce setup canvases.
- **Set up npm** — [docs/workflows/setup-nexus-npm.md](docs/workflows/setup-nexus-npm.md). proto-kit is **public-npm-first** (app-shells use only public-scope packages). The default path needs no credentials, SSO, or VPN. Auto-invoked when `machine_ready.npm_packages.status` is not `ready`; also invokable when a user says "npm install isn't working." The script's `--nexus` opt-in retains the full Salesforce Nexus token-mint flow for the future case where an app-shell needs an internal-only `@sfdc-internal/*` package — see [docs/engineering-reference.md § npm registry policy](docs/engineering-reference.md#npm-registry-policy).

### Not yet specified (awaiting full spec)

- **Refresh app shell from upstream** — when the user says "refresh lex-slds from upstream" or similar. For now, tell the user this flow isn't fully specified yet and ask whether to run the raw `git subtree pull --prefix=app-shell/<x> <x>-upstream main --squash` command manually.
- **Mark project ready for review** — when the user says "mark this ready for review" or similar. For now, tell the user this flow isn't fully specified yet and ask whether to edit `project.yaml` (set `status: ready_for_review`, bump `updated`), commit, and push manually.

## Execution state — `.claude/execute-state.yaml`

A machine-readable journal of this clone's state. Gitignored (per-clone only). Read it at the start of any flow; write to it after state-changing operations.

Fields:
- `machine_ready_last_checked`, `machine_ready.*.status` — populated by the SessionStart hook. Cached 24h.
- `clone_bootstrapped_at` — **vestigial.** Layer 2 no longer writes this; bootstrap is implicit in the project-branch sub-flows. Field remains for backward compatibility.
- `current_project`, `current_rev` — most recently active.
- `projects` — per-project journal (when created/checked-out, last activity, notes).
- `recent_flows` — append-only flow invocation log, truncated at 50.

## Environment

- GHE host: always `GH_HOST=git.soma.salesforce.com`. Export at flow start if not present.
- All git ops happen inside this repo's working tree. Never `cd` elsewhere mid-flow.
- **Commit messages are plain.** No "Generated with Claude Code" footer, no `Co-Authored-By: Claude`.
- **PRs** are plain. No attribution footer.
- **Preview hosting (`gh-pages`).** Interactive previews publish to proto-kit's own `gh-pages` branch and serve at `https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/<project>/<rev>/<shell>/`. GHES has no per-branch Pages URLs — everything is subdirectory-namespaced under one site. The `gh-pages` branch is **append/rebase-only — never force-push it**, and **only [publish-preview.md](docs/workflows/publish-preview.md) ever writes to it** (the app-shells ship no `deploy` script of their own — publishing lives only in that flow). Local-run only — no SFCI/GitHub Actions auto-publish.

## What to do when something doesn't match a named flow

Ask first. A wrong guess can violate a hard rule. When in doubt, describe what you'd do and wait.

## Known unknowns (TODO)

- Launchpad cron cadence and trigger mechanism
- Branch protection rule configuration (do we rely on GHE rules or CLAUDE.md discipline?)
- Node/runtime version pins per app shell (follow-up after inspecting upstream `package.json`s)
- `#proto-kit` Slack channel — doesn't exist yet; worth creating before workshop
- Spec out Refresh-app-shell and Mark-ready-for-review flows (currently stubbed above)
- Project-page rev UX pass — `project-index.html` is the rev browser for Foundry arrivals (we feature only the project branch in Foundry); needs a visual/hierarchy pass. Separate follow-up branch.
