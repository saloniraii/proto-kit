# proto-kit

Where we build interactive prototypes of new Slack and Salesforce product ideas — fast.

Every prototype lives in its own space. You can iterate without breaking anyone else's work. When something's ready to show leadership, it shows up on the review site automatically.

You talk to Claude. Claude handles the technical stuff.

> **For whom:** designers, PMs, and anyone in Sona Allen's Growth UX org who wants to stand up a high-fidelity prototype.
> **Not for:** shipping production features, building new design systems from scratch, or full-stack development. See the [Non-Goals](#non-goals) section.

---

## What you'll actually do

Open this repo in Claude Code and say things like:

- **"Work on project alpha"** — if `alpha` exists, Claude picks up where you left off. If it doesn't, Claude offers to create it.
- **"Start a revision"** — open a short-lived branch off your project to explore an idea you might throw away.
- **"Commit and push my changes"** — save your work. Claude writes a sensible commit message and asks you to approve it.
- **"Publish a preview"** — build the app and push it to a shareable URL on `gh-pages` so you can show it to the team.
- **"Open a PR"** — propose your rev branch for review into its parent project.

You don't need to know what a rev branch, subtree, or `gh-pages` is. Claude does.

**New to the repo?** Walk through your first project end to end in [docs/getting-started.md](docs/getting-started.md).

## First-time setup

**Before you can use this repo**, your machine needs Claude Code, a couple of CLI tools, and access to our internal GitHub. The Salesforce AI team maintains the canonical guide:

> **→ [Getting Started with Claude Code: DevBar, Claude, AI Suite & MCP](https://salesforce.enterprise.slack.com/docs/T01G0063H29/F0AU7D41HSL)** (Slack canvas)

Follow it end to end. It's one DevBar install, then Claude Code, then AI Suite — all via one-click tools. DevBar handles git, gh, Node, npm, and plugin installs automatically.

Once that's done, come back here, open the repo in Claude Code, and you're ready.

**If something breaks during setup**, the AI team's Slack canvas has a troubleshooting section. Post in `#claude-code-help` if you're stuck. When you open this repo with Claude, the tool will also check your machine and offer to fix what's missing.

## What's here

```
proto-kit/
├── app-shell/                  ← the actual prototype UI lives here (once you start a project)
│   ├── lex-slds/               ← Lightning Experience app shell, SLDS design system
│   └── slack/                  ← Slack app shell (for Slack prototypes)
├── project.yaml                ← info about the current project (Claude maintains this)
├── mock-data/                  ← fake users, orgs, records your prototype uses
├── configs/                    ← environment settings for the app shells
├── CLAUDE.md                   ← Claude's instructions (don't edit directly)
├── docs/                       ← deeper documentation
└── _template/                  ← starter files copied into new projects
```

When you're on `main`, `app-shell/` is mostly empty on purpose — it fills in when you start a project.

## Non-goals

This repo isn't for:
- **Production features.** Prototypes are throwaway. Engineers re-implement whatever we explore here, inside the real Slack / Core codebases, with proper testing and review.
- **New design systems.** We prototype *against* existing design systems (SLDS2 Starter Kit for Core, Slack's design system). We don't invent new ones.
- **UX Engineer fit-and-finish.** If you need to polish a production component, work in the actual product repo.

## What's related

- **[launchpad](#)** — review site that hosts running prototypes (in development; doesn't exist yet).
- **App shell sources** — read-only upstreams we pull from:
  - [scg-design-engineering/lex-slds](https://git.soma.salesforce.com/scg-design-engineering/lex-slds) — Lightning Experience, SLDS design system
  - [scg-design-engineering/slack](https://git.soma.salesforce.com/scg-design-engineering/slack) — Slack-style React shell

## For engineers and tooling maintainers

If you're here to work on the repo's plumbing (Claude flows, bootstrapping, the hook script, the branching model), see:

- **[docs/engineering-reference.md](docs/engineering-reference.md)** — architecture, branching model, `git subtree`/submodule strategy, hard rules
- **`CLAUDE.md`** — the source of truth for Claude-mediated flows
- **[.claude/README.md](.claude/README.md)** — what's in the `.claude/` directory and why

## Help

- **`#claude-code-help`** — Claude Code setup and usage
- **Workshop attendees:** reach out to `@sbutterfield` directly

---

*Status: in active use. Multiple projects shipping previews via `gh-pages`. The branching model and named flows are stable; the launchpad review site is still in development.*
