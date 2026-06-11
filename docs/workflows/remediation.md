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
| npm registry not routed through Salesforce nexus (`npm_registry.status: not_salesforce`) | Salesforce internal nexus-proxy mirrors public npm | `npm config set registry https://nexus-proxy.repo.local.sfdc.net/nexus/content/groups/npm-all/` (user-global; reversible with `npm config delete registry`) |
| Nexus npm credentials missing or rejected (`npm_nexus.status` is not `ready`) | `~/.npmrc` lacks `_auth=` lines for Nexus, or token is expired/wrong | Run guided one-time setup: see [setup-nexus-npm.md](setup-nexus-npm.md). Helper opens the Nexus user-token page in the browser and walks through the paste step. |

## npm registry — longer form

The public `registry.npmjs.org` is **intermittently unreachable** from Salesforce corp-net depending on VPN state, region, and time of day. The Salesforce nexus proxy at `https://nexus-proxy.repo.local.sfdc.net/nexus/content/groups/npm-all/` mirrors the public registry and is always reachable. When the Layer 1 hook reports `npm_registry.status: not_salesforce` or `unknown`, the flow should offer to switch the user's global npm registry:

```
npm config set registry https://nexus-proxy.repo.local.sfdc.net/nexus/content/groups/npm-all/
```

This is a per-user change (writes to `~/.npmrc`), reversible via `npm config delete registry`. It affects every npm install the user runs, not just proto-kit's.

Note that even with the user's global registry set, upstream app-shell repos ship a `package-lock.json` whose `resolved` URLs are hardcoded against the public registry. npm v7+ prefers lockfile-resolved URLs over the registry config, so a global override alone is not enough — the `create-new-project.md` flow also writes a per-subtree `.npmrc` and deletes the lockfile after `git subtree add`, forcing npm to regenerate against the nexus mirror.

The registry URL alone isn't enough either. The Nexus mirror requires authentication, and `npm install` will fail with `E401 BASIC realm="Sonatype Nexus Repository Manager"` unless `~/.npmrc` carries `_auth=` lines for both the `groups/npm-all/` and `repositories/npmjs-internal/` paths. The Layer 1 hook's `npm_nexus.status` field surfaces this independently from `npm_registry.status` — a registry URL set correctly but missing credentials reads as `npm_registry: ok` plus `npm_nexus: missing_npmrc` or `no_auth_lines`.

The Layer 1 probe runs `npm view @salesforce-ux/design-system version --registry=<nexus-proxy npm-all URL>`. This is a real authenticated metadata fetch — the same one `npm install` does — so a green `npm_nexus: ready` means `npm install` will succeed. We deliberately do NOT poke the Nexus web portal at `https://nexus-dev.data.sfdc.net` to determine readiness; the portal can be down or blocked while the npm endpoint is fine, and a portal liveness check tells us nothing about whether the user's `~/.npmrc` token is accepted.

Status decisions:

- `npm_nexus.status: missing_npmrc` / `no_auth_lines` / `auth_fails` → route to [setup-nexus-npm.md](setup-nexus-npm.md). The helper is idempotent and the right answer for all three.
- `npm_nexus.status: unreachable` → network problem, not a credential problem. Ask the user to check VPN / Zscaler before re-running. Don't re-mint a token; the existing one is likely fine.
- `npm_nexus.status: probe_failed` → npm errored with something neither auth nor network-shaped. Inspect `~/.npm/_logs/<latest>.log` together with the user before guessing a fix.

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
