# proto-kit

A monorepo for rapid prototyping of product ideas against Salesforce app shells (Core and Slack). Each prototype lives on its own long-lived Git branch, carries its own copy of the app shell source, and is reviewed/demoed via the separate **launchpad** app.

> **Status:** Early scaffolding. Expect the layout and tooling to change.
> **Source of truth for architecture:** `<placeholder — link to scng-prototyping-plan.md location in Obsidian or shared docs>`

---

## Goals

- **Rapid prototyping** — designers and engineers carve out a project branch, modify app-shell code freely, and iterate without affecting anyone else's work.
- **Isolation by branch** — each project (`p/<project>`) is a dangling artifact forever. Nothing from a project branch ever flows back to `main`, nothing ever flows upstream to the app-shell source repos.
- **One-way upstream** — we consume the latest upstream app shell via `git subtree pull`. We never push modifications back. App-shell upstreams are read-only for us.
- **Reviewable prototypes** — when a project is ready for leadership review, the `launchpad` app builds and runs the vendored app-shell processes on Heroku so non-engineers can click through running prototypes.

## Repo layout

```
proto-kit/
├── app-shell/                          ← vendored app-shell code (on project branches)
│   ├── coreapp-default/                ← Core app shell (submodule on main, subtree on p/*)
│   └── slack/                          ← Slack app shell (submodule on main, subtree on p/*)
├── project.yaml                        ← manifest read by launchpad (per-branch)
├── CLAUDE.md                           ← Claude-mediated git flows + guardrails
├── README.md                           ← you are here
└── _template/                          ← scaffolding seeded into new project branches
    ├── mock-data/
    └── configs/
```

On `main`, `app-shell/*` directories are **git submodules** pinned to each upstream's `main` — a clean baseline reference with no vendored code.

When a project branch is forked from `main`, those submodules are converted to **subtrees** (real tree content). All prototype modifications live on the project branch or its revision branches.

### Upstream app shells

| App shell directory | Upstream repo |
|---|---|
| `app-shell/coreapp-default` | `https://git.soma.salesforce.com/a-guevara/design-system-2-starter-kit` — Vite + LWC + SLDS starter for Salesforce UI prototyping |
| `app-shell/slack` | `https://git.soma.salesforce.com/a-rice/slackcrm-hg` — high-fidelity Slack UI clone (React + TypeScript + Tailwind) *(interim — personal fork; to be moved)* |

## Branching model

| Branch kind | Convention | Example | Lifetime |
|---|---|---|---|
| Trunk | `main` | `main` | Permanent — clean template only |
| Project | `p/<project>` | `p/alpha` | Long-lived; dangling forever |
| Revision | `p/<project>/rev/<user>/<rev-name>` | `p/alpha/rev/alice/auth-flow` | Short-lived; merged via PR into its project branch |

**Hard rules** (enforced by branch protection + `CLAUDE.md` guardrails):

- Project branches **never** open PRs into `main` and are **never** force-pushed.
- Revision branches open PRs **into their project branch only**.
- App-shell modifications **never** push back upstream (`git subtree push` is forbidden; `pushurl` is set to `no-push` on app-shell remotes as a second line of defence).

## Prerequisites

- macOS or Linux; recent `git` (>= 2.30 recommended for decent `subtree` behaviour)
- `gh` CLI, authenticated against the internal GHE host: `export GH_HOST=git.soma.salesforce.com`
- Node.js `<placeholder — version range once app shells land>`
- Claude Code CLI — this repo is designed to be driven via Claude prompts. See `CLAUDE.md`.

## How to work in this repo

**Prefer Claude-mediated flows over raw git.** The `CLAUDE.md` in this repo defines named flows like "start a new project," "start a revision," "open a PR," "mark ready for review," etc. Those flows enforce our branching rules uniformly — which matters because raw git makes it very easy to accidentally force-push, push upstream, or open a PR against the wrong base.

Typical flows (see `CLAUDE.md` for exact invocations):

1. Clone the repo: `gh repo clone scg-design-engineering/proto-kit -- --recurse-submodules`
2. Ask Claude to **start a new project** (creates `p/<project>`, converts submodules → subtrees, seeds scaffolding)
3. Ask Claude to **start a revision** (creates `p/<project>/rev/<your-user>/<rev-name>`)
4. Make changes, ask Claude to **commit and push**
5. Ask Claude to **open a PR** into the project branch
6. When the project is demo-ready, ask Claude to **mark ready for review** — launchpad picks it up on its next cron cycle

## What's in scope for this repo

- Project branches and revision branches
- Vendored app-shell source (via subtree) on project branches
- `project.yaml` manifests that launchpad reads
- Mock data and environment configs per project
- Claude flows that enforce our branching model

## What's NOT in scope

- Deployment infrastructure (owned by `launchpad`)
- App-shell upstream changes (push to the upstream repos directly — not through proto-kit)
- Anything that touches `main` beyond template/bootstrap updates

## Related repos

- **`launchpad`** — review UI + Heroku-based runtime for `ready_for_review` project branches. *(not yet created)*
- **App-shell upstreams** — the source-of-truth repos we consume read-only. See the table above.

## Troubleshooting

`<placeholder — common issues and fixes to be added as they surface>`
