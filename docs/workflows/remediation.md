# Remediation — mapping Layer 1 failures to canonical guidance

When `machine_ready.*.status` is `missing`, cite the canonical Salesforce setup guide rather than inventing steps. Don't reproduce instructions inline unless asked; link and summarize.

| Failing check | Canonical guidance | Quick remediation |
|---|---|---|
| DevBar not installed (prereq for everything else) | Slack canvas F0AU7D41HSL "Install DevBar" section | `curl -fsSL https://rpm.repo.local.sfdc.net/artifactory/strata-blobs/aibar/install.sh \| bash` then `source ~/.zshrc` |
| `git` missing | DevBar handles this transitively | Install DevBar |
| `gh` missing | DevBar handles this | Install DevBar |
| `gh` not authed against `git.soma.salesforce.com` | Use `gh auth login` | `gh auth login --hostname git.soma.salesforce.com` (interactive — user pastes code) |
| `node` / `npm` missing | DevBar + Salesforce internal tooling | Install DevBar; verify with `node -v && npm -v` |
| Xcode CLT missing | macOS prompt during DevBar install | `xcode-select --install` (GUI prompt appears — click Install) |
| `aisuite` missing | Slack canvas F0AU7D41HSL "Install AI Suite" section | `devbar tools install aisuite` or DevBar UI |
| Claude Code not installed | Slack canvas F0AU7D41HSL "Install Claude Code via DevBar" | `devbar tools install claude-code` |
| npm can't resolve packages (`npm_packages.status` is not `ready`) | proto-kit is public-npm-first; the app-shells need only public-scope packages | Run guided setup: see [setup-nexus-npm.md](setup-nexus-npm.md). The default path verifies/writes a public `~/.npmrc` — no SSO, no VPN, no token. (`nexus_broken` = a dead Nexus token; the helper switches you to public, which is all proto-kit needs.) |

## npm packages — longer form

proto-kit is **public-npm-first**. The app-shells depend only on public-scope packages (`@salesforce-ux/*`, `@lwc/*`), all dual-published to public npm, so npm's built-in default registry resolves them with no Salesforce credentials, no SSO, and no VPN. We do **not** route through (or require) the Salesforce Nexus mirror. See [engineering-reference.md § npm registry policy](../engineering-reference.md#npm-registry-policy) for the full rationale and the trigger that would flip proto-kit back to Nexus-required.

The Layer 1 probe runs `npm view @salesforce-ux/design-system version` against the user's **effective** registry — npm's fully-resolved config, exactly what `npm install` uses. A green `npm_packages.status: ready` means `npm install` will resolve the app-shells' dependencies, regardless of whether the user is on npm's default, an explicit public `~/.npmrc`, or a working Nexus setup. We deliberately do NOT poke the Nexus web portal at `https://nexus-dev.data.sfdc.net` to determine readiness — the portal can be down while the npm endpoint is fine, and vice versa.

Status decisions:

- `npm_packages.status: nexus_broken` → the user's effective registry is the Nexus mirror but the token was rejected (HTTP 401/403, usually expired). This is **recoverable without a re-mint**: proto-kit needs only public packages, so [setup-nexus-npm.md](setup-nexus-npm.md) (default flow) switches `~/.npmrc` to public, or the `create-new-project.md` flow writes a project-scoped public `.npmrc`. Re-minting the Nexus token (`setup-nexus-npm.sh --nexus`) is only worthwhile if the user relies on Nexus for other repos.
- `npm_packages.status: unreachable` → network problem, not a credential problem. Ask the user to check VPN / Zscaler before re-running. If they're on Nexus and want to keep working regardless, the default helper switches them to public (always reachable when on any network).
- `npm_packages.status: probe_failed` → npm errored with something neither auth- nor network-shaped. Inspect `~/.npm/_logs/<latest>.log` together with the user before guessing a fix.
- `npm_packages.status: missing` → npm isn't installed; install DevBar first.

Note on lockfiles (orthogonal to registry choice): upstream app-shell repos may ship a `package-lock.json` whose `resolved` URLs are hardcoded to whatever registry the maintainer used. npm v7+ prefers lockfile-resolved URLs over registry config, so the `create-new-project.md` flow removes any imported lockfile after `git subtree add`, forcing npm to regenerate against the contributor's own registry. The root `.gitignore` keeps the regenerated lockfile (and any project-scoped `app-shell/*/.npmrc` fallback) out of version control.

## If many checks are missing (first-run scenario)

Skip the granular checks and recommend: "Your machine looks like it's just getting set up for the first time. Let's run the full DevBar installer — it handles git, gh, node, npm, Claude Code, AI Suite, and the Salesforce plugin stack in one go. Point me at the Slack canvas F0AU7D41HSL and I'll walk you through it."

## Windows

The canonical DevBar path isn't supported on Windows. Link the user to `docs.internal.salesforce.com/ai/claude-code/claude-setup/#windows-installation` and ask them to return once setup completes.

## Help channels

- `#claude-code-help` — first stop for Claude Code issues
- `#ai-week-dms` (or similar per canvas F0AUT4G3EQZ) — AI Week general
- `#proto-kit` (TBD — doesn't exist yet; flag for creation before workshop)

## Auto-accept-edits mode

Offer to flip into auto-accept-edits mode when:
- A multi-step remediation is needed (3+ installs in sequence)
- The user has already approved the *intent* (e.g., "yes, fix my machine") but would otherwise have to re-approve every file/command
- The operations are well-understood (from this file or the canonical guides), not speculative

Announce before flipping: "Switching to auto-accept edits for the next few minutes so I can work through this without interrupting you. I'll switch back when done." Then proceed.

Do NOT flip into auto-accept mode when:
- User hasn't approved the overall direction
- Any step involves `sudo`, force-pushes, or anything in the hard-rules list
- The task is speculative ("let me try X and see if it works")
