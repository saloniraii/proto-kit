# Engineering reference — proto-kit plumbing

For contributors working on the repo's infrastructure (Claude flows, hooks, branching rules, CI). If you're here to prototype a product idea, you want the top-level [README.md](../README.md) instead.

## Architecture in one paragraph

proto-kit is a monorepo with a branching model designed to isolate throwaway prototypes from each other and from upstream app shells. `main` is a clean template with app-shell code referenced as **git submodules**. When a contributor starts a new project, Claude forks `main` into a long-lived `p/<project>` branch and converts the app-shell submodules to **git subtrees** (vendored tree content) so the project can diverge freely. Rev branches (`rev/<project>/<user>/<rev-name>`) are short-lived; they open PRs back into the project branch, never into `main`. The launchpad app (separate repo, not yet built) indexes project branches marked `ready_for_review` and runs each app shell as a Heroku dyno.

## Branching model

| Branch kind | Convention | Example | Lifetime |
|---|---|---|---|
| Trunk | `main` | `main` | Permanent — clean template only |
| Project | `p/<project>` | `p/alpha` | Long-lived; dangling forever |
| Revision | `rev/<project>/<user>/<rev-name>` | `rev/alpha/alice/auth-flow` | Short-lived; PR-merged into its project branch only |
| Steward (meta-work) | `u/<user>` or `bootstrap/<topic>` | `u/sbutterfield`, `bootstrap/initial-scaffolding` | Short-lived; PR-merged into `main` via the repo steward |

**Hard rules:**
- Project branches **never** PR into `main`. They are permanent prototypes.
- Project branches are **never** force-pushed. Append-only.
- Revision branches PR **only into their project branch**.
- App-shell modifications **never** push back upstream (`git subtree push` is forbidden; `pushurl=no-push` is set on the app-shell remotes as a second line of defence).
- On `main`, `app-shell/*` are submodules — never hand-edit them there. Edits happen on project branches, where `app-shell/*` are subtrees.

These are enforced by Claude flows in [CLAUDE.md](../CLAUDE.md) and (once configured) by GHE branch protection rules.

## Submodule vs subtree

On `main`: submodules pinned to each upstream's `main`. Clean pointer-only reference; the monorepo stays small.

```
app-shell/
├── lex-slds/            ← submodule → git.soma.salesforce.com/scg-design-engineering/lex-slds:main
├── slack/               ← submodule → git.soma.salesforce.com/a-rice/slackcrm-hg:main (interim)
├── ms-teams/            ← submodule → git.soma.salesforce.com/scg-design-engineering/ms-teams:main
└── spiff/               ← submodule → git.soma.salesforce.com/scg-design-engineering/spiff:main
```

On project branches: subtrees. The first commit on a new project branch runs `git subtree add` against each upstream to materialize real tree content, then removes `.gitmodules`. All subsequent app-shell edits are normal commits.

Why subtree on project branches (vs. submodule everywhere):
- **Contributors can edit app-shell files as normal commits.** No nested-repo confusion, no `git submodule update` dance, no stale-pointer bugs.
- **One-command upstream refresh.** `git subtree pull --prefix=app-shell/<x> <x>-upstream main --squash` merges latest upstream against local divergence; conflicts resolve in the parent's working tree.
- **Clean project-branch history.** `--squash` prevents upstream commits from ballooning our log.

Trade-off: repo size grows on project branches. By design — divergence is the whole point.

Why submodule on `main`:
- **Audit-clean baseline.** Main carries a specific upstream commit, nothing more. Anyone cloning can see exactly what version was the starting point.
- **Impossible to accidentally commit app-shell changes to `main`.** Submodule gitlinks would need to be updated *inside* the submodule repo first, which is itself protected by `pushurl=no-push`.

### The pinned commit does not gate project work

A common worry: "if `main`'s submodule pin is stale, do projects start from an old app-shell?" **No.** The pin on `main` is a *bookmark, not a lock*.

When `create-new-project` converts a shell to a subtree, it runs `git subtree add --prefix=app-shell/<x> <x>-upstream main --squash` — it pulls the **upstream's `main` ref (live from remote)**, not the gitlink pin. (The flow does `git submodule update --init` first, which checks out the pin — but only so it can immediately `deinit`/`git rm` it before the subtree-add.) So **every new project branch starts from the latest upstream `main`, whatever the pin says.** Refreshing mid-project (`git subtree pull … <x>-upstream main`) is upstream-driven too.

What the pin *does* affect, both low-stakes:
1. **The clean-clone baseline** — a `git clone --recurse-submodules` of `main` materializes the pinned commit (the "here's the starting point" audit reference above).
2. **Nothing a contributor experiences** while working a project.

Practical upshot: keeping the pin current is good hygiene (it keeps `main`'s baseline honest), but a shell can race ahead of its pin freely — prototypes always pick up the shell's real latest at branch-creation time. **Bumping a pin is never urgent, and a stale pin never holds a project back.**

## Prerequisites

- macOS or Linux (Windows requires manual install; see canonical canvas)
- git ≥ 2.30
- `gh` CLI authenticated against `git.soma.salesforce.com`
- Claude Code CLI
- Node.js ≥ 18 (exact version TBD — both app-shell upstreams have their own `package.json`)
- `aisuite` (for Slack/Google MCP integrations)
- Xcode Command Line Tools (macOS)

DevBar handles most of this — see the [canonical setup canvas](https://salesforce.enterprise.slack.com/docs/T024GGW34/F0AU7D41HSL).

## The three-layer flow model

Claude flows operate at three layers. Understanding this model helps when debugging.

### Layer 1 — machine readiness (SessionStart hook)

Source: `.claude/hooks/machine-readiness.sh`

Runs once per session (cached 24h via `.claude/execute-state.yaml`). Checks each required dependency and writes status. Non-blocking — failed checks don't abort the session; flows surface the remediation when the user invokes them.

Extend this by adding checks in the `check_cmd()` calls inside the hook script.

### Layer 2 — clone readiness (idempotent helper)

Source: CLAUDE.md, "Layer 2 helper" section.

Runs silently at the start of every flow that touches git. Ensures upstream remotes are configured with correct URLs and `pushurl=no-push`, and that submodules are initialized. Writes `clone_bootstrapped_at` to `.claude/execute-state.yaml` once it's run successfully.

This is what made the old "Start a new project" flow unsafe on second invocation — remote adds were unconditional and would fail. Layer 2 makes them idempotent.

### Layer 3 — intent resolution (user-facing)

Source: CLAUDE.md, "Work on project X" primary flow.

One user-facing verb (`Work on project X`) that inspects `origin/p/*` and routes:
- Exact match → offer to check out, start rev, or pick different name
- Close match (Levenshtein ≤ 2 or separator/case variation) → surface to prevent duplicates
- No match → confirm new-project creation

All sub-flows (Create, Check-out-existing, Start-a-revision) live under this umbrella.

## `.claude/` directory

| File | Role | Committed |
|---|---|---|
| `.claude/README.md` | Describes the directory | yes |
| `.claude/settings.json` | Team-shared settings; registers the SessionStart hook | yes |
| `.claude/settings.local.json` | Per-user approved permissions and personal overrides (Claude Code auto-creates) | **no** (gitignored) |
| `.claude/hooks/machine-readiness.sh` | Layer 1 dependency checks | yes |
| `.claude/execute-state.yaml` | Per-clone state journal | **no** (gitignored) |

`.gitignore` uses a selective pattern rather than blanket-ignoring `.claude/`, so committed pieces land correctly:
```
.claude/execute-state.yaml
.claude/settings.local.json
```

### Bash allowlist in `settings.json`

`.claude/settings.json` ships a `permissions.allow` block with ~35 `Bash(<pattern>)` rules covering every git, gh, cp, mkdir, and npm command the proto-kit flows actually use. Purpose: let a user run through a 10+ command flow (e.g., Create-new-project) without getting prompted to approve each individual `git` call.

Claude Code's `acceptEdits` mode auto-approves **file edits and basic filesystem commands only** — it does NOT auto-approve Bash. Pre-allowlisting the Bash patterns is the supported way to skip prompts for known-safe commands, regardless of the active permission mode.

What's **deliberately excluded** (so they still prompt):

- `git push --force*` and `git push --force-with-lease*` — forbidden against project branches per hard rule #2.
- `git branch -D` and `git push origin --delete` — branch deletion is opt-in-only per hard rule #6.
- `git reset --hard` — history-altering on the local clone.
- `gh pr merge` — merging is a human decision, not automation-driven.
- `npm config set registry*` — user-global mutation; remediation flow handles this with explicit offer.
- `rm -rf` (with any argument other than the exact `.git/modules/app-shell` used in de-submodule step) — destructive.
- Anything not enumerated: prompts, as designed.

When adding a new command to a flow, also add its pattern to `permissions.allow` in `settings.json` so users don't get a new prompt. Use the narrowest pattern that still covers the call — e.g., `Bash(git push origin*)` not `Bash(git push*)` (the latter would swallow `git push --force`).

#### How the matcher actually works

Claude Code's Bash permission matcher has two non-obvious behaviors that determine whether a workflow command auto-approves or prompts:

1. **Compound commands are split on shell operators (`&&`, `||`, `;`, `|`, `|&`, `&`, newlines), and EVERY subcommand must be independently allowlisted.** A command like `git remote add foo … 2>/dev/null || true` produces two subcommands: `git remote add foo … 2>/dev/null` (matched by `Bash(git remote*)`) and `true` (matched by `Bash(true)`). If either is missing from the allowlist, the whole compound prompts. This is why `Bash(true)` is in the allowlist: it lets the idempotency idiom `<cmd> || true` flow through cleanly.

2. **Wildcards span spaces and arguments, but not shell operators.** `Bash(git remote*)` matches `git remote add upstream foo bar 2>/dev/null` (the `*` covers the redirect because it's just more characters in the same subcommand). It does NOT match across `||` or `&&` because those split the command first.

Two implications for new flow additions:

- **Redirects (`>`, `>>`, `2>/dev/null`, `2>&1`) inside a single subcommand are fine** — the existing wildcard pattern covers them. No new allowlist entry needed.
- **The `||` / `&&` idempotency idiom needs the trailing literal allowlisted.** If you write `<cmd> || true`, allowlist `Bash(true)`. If you write `<cmd1> && <cmd2>`, allowlist both `<cmd1>` and `<cmd2>` patterns.

#### `git -C <path>` is anchored separately

`Bash(git remote*)` does NOT match `git -C app-shell/foo remote …` because the matcher anchors on the literal command prefix `git -C`, not `git remote`. When a workflow uses the `git -C <path>` form, allowlist it explicitly: `Bash(git -C app-shell/lex-slds *)`, `Bash(git -C app-shell/slack *)`, `Bash(git -C app-shell/ms-teams *)`, and `Bash(git -C app-shell/spiff *)` are the patterns currently in use, scoped to the four known app-shell paths.

Path-narrowed `git -C` patterns are officially flagged as "fragile" by Claude Code docs (quoted args, variables, extra spaces, and trailing redirects can all cause the pattern to miss). They work here because the workflow controls the exact form. Don't propagate this pattern style outside proto-kit's known call sites.

### settings.json vs settings.local.json

Claude Code's project settings split is the reason `settings.json` can stay committed without per-user drift. The split works as follows:

- `settings.json` — team-shared, committed. Holds the hook registration, model choices, any policy that applies to everyone who clones the repo.
- `settings.local.json` — per-user-per-clone. Claude Code auto-creates it the first time a user approves a tool permission, and auto-adds it to `~/.config/git/ignore` globally. We also gitignore it in-repo as a belt-and-suspenders for workshop attendees whose global ignore may not be configured.

Settings merge across the two files: array settings (like `permissions.allow`) union, scalar settings use "most-specific wins" precedence. A hook registered in the committed `settings.json` fires on every clone regardless of any local overrides.

When any Claude instance is asked to modify settings in this repo, the root `CLAUDE.md` directs it to write to `settings.local.json`, not `settings.json`. That prevents a user's personal approval from sneaking into a commit.

## Contributor workflow — raw git (skip Claude)

You shouldn't need this — Claude handles it — but for debugging or CI:

```bash
export GH_HOST=git.soma.salesforce.com

# Clone
gh repo clone scg-design-engineering/proto-kit -- --recurse-submodules
cd proto-kit

# Start a project (manual equivalent of "Work on project <name>" → Create new)
git switch -c p/alpha
git submodule deinit -f app-shell/lex-slds app-shell/slack app-shell/ms-teams app-shell/spiff
git rm app-shell/lex-slds app-shell/slack app-shell/ms-teams app-shell/spiff
rm -rf .git/modules/app-shell
git commit -m "p/alpha: remove app-shell submodules (prep for subtree)"

git remote add lex-slds-upstream git@git.soma.salesforce.com:scg-design-engineering/lex-slds.git
git remote set-url --push lex-slds-upstream no-push
git remote add slack-upstream git@git.soma.salesforce.com:a-rice/slackcrm-hg.git
git remote set-url --push slack-upstream no-push
git remote add ms-teams-upstream git@git.soma.salesforce.com:scg-design-engineering/ms-teams.git
git remote set-url --push ms-teams-upstream no-push
git remote add spiff-upstream git@git.soma.salesforce.com:scg-design-engineering/spiff.git
git remote set-url --push spiff-upstream no-push

git subtree add --prefix=app-shell/lex-slds lex-slds-upstream main --squash
git subtree add --prefix=app-shell/slack slack-upstream main --squash
git subtree add --prefix=app-shell/ms-teams ms-teams-upstream main --squash
git subtree add --prefix=app-shell/spiff spiff-upstream main --squash

cp _template/project.yaml ./project.yaml
cp -r _template/mock-data ./mock-data
cp -r _template/configs ./configs
# edit project.yaml
git add -A
git commit -m "p/alpha: seed project scaffolding"
git push -u origin p/alpha

# Revision branch
git switch -c rev/alpha/<user>/<rev>
# ... make changes ...
git push -u origin rev/alpha/<user>/<rev>
gh pr create --base p/alpha --head rev/alpha/<user>/<rev> --fill

# Refresh app shell from upstream
git subtree pull --prefix=app-shell/lex-slds lex-slds-upstream main --squash
git subtree pull --prefix=app-shell/ms-teams ms-teams-upstream main --squash

# Mark ready for review
# ... edit project.yaml → status: ready_for_review ...
git commit -am "p/alpha: mark ready_for_review"
git push
```

## npm registry policy

**proto-kit is public-npm-first.** `npm install` resolves against the **public** registry (`registry.npmjs.org`) by default. We do not route through — or require — the Salesforce Nexus mirror.

### Why public is the default

The app-shells depend only on **public-scope packages** (`@salesforce-ux/*`, `@lwc/*`), every one of which is dual-published to public npm. There are **zero `@sfdc-internal/*` dependencies** in either `app-shell/lex-slds/package.json` or `app-shell/slack/package.json` today. So nothing the app-shells need is gated behind Salesforce-internal credentials, and forcing contributors through a Nexus token-mint (SSO, VPN, a one-time-reveal modal, an expiring token) buys us nothing but setup friction and a recurring "npm install 401s" support load. Most contributors here are non-engineers; "it just works on a fresh machine" is worth far more than the theoretical reliability edge of an internal mirror.

This is a deliberate reversal of an earlier Nexus-first stance. The original argument for Nexus was that public `registry.npmjs.org` is *intermittently* unreachable on Salesforce corp-net. That risk is real but rare, and it now trades against a guaranteed, every-contributor setup cost. We accept the occasional "retry your install / check VPN" over a mandatory credential dance. Users who already have a working Nexus `~/.npmrc` keep it transparently (the tooling never overwrites a working config), so they retain corp-net reliability without anyone else paying for it.

### How it's enforced (three places, all "don't force a registry")

- **Layer 1 hook** (`machine-readiness.sh`) probes `npm view <public-scope pkg>` against the user's **effective** registry and writes `machine_ready.npm_packages` (`status` + `mode`). It does not push anyone toward Nexus. A fresh machine on npm's built-in default reads `ready` / `mode: default`.
- **`create-new-project.md` §5** does **not** commit a registry-pinning `.npmrc` into the subtrees. It only removes any imported `package-lock.json` (see below). A public `app-shell/<shell>/.npmrc` is written **only** as a per-clone fallback when a contributor's machine is in the `nexus_broken` state, and that file is gitignored.
- **`setup-nexus-npm.sh`** defaults to public; the full Nexus token-mint flow is retained behind `--nexus`.

### Lockfiles (orthogonal to registry choice)

A committed `package-lock.json` hardcodes `resolved` URLs to whatever registry the lockfile's author used, and npm v7+ prefers those over any registry config. So a tracked lockfile would silently pin the registry regardless of this policy. The root `.gitignore` excludes `package-lock.json` at any depth (inherited into `app-shell/*` subtrees automatically — subtrees are regular directories to git). `create-new-project.md` also `git rm`s any lockfile that `git subtree add` imported verbatim, because subtree-add ignores local `.gitignore` at import time. Net effect: `npm install` regenerates a local lockfile against the contributor's own registry, and it stays out of `git status`.

### <a name="flip-to-nexus"></a>If this changes: flipping back to Nexus-required

The moment an app-shell takes a dependency on an **internal-only `@sfdc-internal/*` package** (one not dual-published to public npm), public-first is no longer sufficient and **the Claude session working in this repo must know to require full Nexus setup.** The trigger and the steps:

**Trigger (detectable):** any `@sfdc-internal/*` entry appears in an `app-shell/<shell>/package.json`, OR `npm install` fails with `404 Not Found` for an `@sfdc-internal/*` specifier. A future Claude reviewing an app-shell refresh should grep the shells' `package.json` for `@sfdc-internal` as a standing check.

**Steps to flip (all the machinery already ships in-repo — nothing new to build):**
1. Every contributor runs `setup-nexus-npm.sh --nexus` (the token-mint flow, preserved exactly for this purpose).
2. Change the `create-new-project.md` §5 pre-gate to require `npm_packages.status == ready` **with `mode: nexus`** (not just `ready`), and have it commit `app-shell/<shell>/.npmrc` pointing at the Nexus `npm-all` group (the URL is in `setup-nexus-npm.sh`). Un-gitignore those `.npmrc` files (remove the `app-shell/*/.npmrc` rule) so the Nexus pin is shared, not per-clone.
3. Update this section and `setup-nexus-npm.md` to state Nexus is required, and update the Layer 1 hook so a non-`nexus` `mode` reads as a remediation-worthy state rather than `ready`.

Until that trigger fires, public-first stands and the `--nexus` path is dormant-but-ready.

## PR base-branch guardrails

A rev branch's PR must target its project branch (`p/<project>`), never `main`. Two mechanisms enforce this in tandem:

1. **The `open-pr.md` flow always passes `--base "p/$project"` explicitly** to `gh pr create`. Derives `project` from the current branch (second segment of `rev/<project>/<user>/<rev>`) and refuses to proceed if the branch shape doesn't match.

2. **`branch.<rev>.gh-merge-base` git config is set at rev-creation time.** The `start-a-revision.md` flow runs `git config branch.rev/<project>/<user>/<rev>.gh-merge-base p/<project>` when creating the rev. This is the safety net: if any Claude invocation freelances `gh pr create` without `--base`, `gh` uses this config before falling back to the repo default.

Why both? `gh pr create` without `--base` consults `gh-merge-base` first, then falls back to the repo default branch (which is `main`). The git config closes that fallback; the explicit `--base` in the flow means we don't rely on the config being correct. If either guard fails in isolation, the other catches the mistake.

## Forbidden operations

- `git push origin p/<project>:main` — never.
- `gh pr create --base main --head p/<project>` — never.
- `git push --force` / `--force-with-lease` against `p/<project>` — never.
- `git subtree push --prefix=app-shell/<x> <x>-upstream ...` — never. `pushurl=no-push` catches accidents; the CLAUDE.md flows won't do it intentionally.
- Hand-editing `app-shell/*` on `main` — edit on a project branch instead.

## Open questions / known gaps

- **Launchpad repo** — doesn't exist yet. Cron cadence, build/run architecture, auth scheme all TBD.
- **Branch protection rules** — currently enforced only by Claude flows + discipline. GHE-level rules for `main` and `p/*` are TODO.
- **Slack upstream relocation** — `a-rice/slackcrm-hg` is a personal fork; needs to move into `scg-design-engineering` or equivalent before the repo is production-shape. (The LEX shell already moved: `a-guevara/design-system-2-starter-kit` → `scg-design-engineering/lex-slds`.)
- **Node version pinning** — each app-shell upstream has its own `package.json`; proto-kit should assert a consistent range once we see what the upstreams settle on.
- **`#proto-kit` help channel** — doesn't exist yet. Create before workshop (2026-05-05) so non-engineer contributors have a clear help path.
