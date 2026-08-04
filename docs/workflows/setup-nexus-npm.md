# Helper — Set up npm

A one-time setup that lets `npm install` succeed inside `app-shell/lex-slds/`, `app-shell/slack/`, `app-shell/ms-teams/`, and `app-shell/spiff/`. **proto-kit is public-npm-first:** the app-shells depend only on public-scope packages (`@salesforce-ux/*`, `@lwc/*`), all dual-published to public npm, so the default path needs **no Salesforce credentials, no SSO, and no VPN** — and on most machines there's literally nothing to do, because npm's built-in default registry already resolves these packages. The full Salesforce Nexus token-mint flow is preserved behind `--nexus` for the future case where an app-shell takes a dependency on an internal-only `@sfdc-internal/*` package. See [engineering-reference.md § npm registry policy](../engineering-reference.md#npm-registry-policy) for the rationale and the exact trigger that would flip proto-kit back to Nexus-required.

**User patterns that route here:**
- "npm install isn't working"
- "set up my npm"
- "set up nexus" / "I'm getting a 401 from nexus" (→ the `--nexus` opt-in, or the public fallback)
- Implicitly: any flow that detects `machine_ready.npm_packages.status` is not `ready` in `.claude/execute-state.yaml`.

## When to invoke

This flow is invoked automatically by:
- **Layer 1 / SessionStart hook** — sets `machine_ready.npm_packages.status` in `.claude/execute-state.yaml`. Statuses: `ready`, `nexus_broken`, `unreachable`, `probe_failed`, `missing`. (Plus a `mode` field: `public`, `nexus`, or `default`.)
- **`create-new-project.md` step 5** — gates on `npm_packages.status`. `ready` proceeds; `nexus_broken` offers a project-scoped public fallback; other states route here first.
- **Direct user request** — when a user says "my npm is broken" or similar.

Do NOT run this every session. The default (public) setup is durable and usually a no-op. The behavioral idempotency check in the script handles "already-working" cases without prompting — including a fresh machine with no `~/.npmrc` whose built-in default already resolves packages.

## How readiness is actually verified

The Layer 1 hook and the helper script use **behavioral verification**, not pattern-matching: if `npm view @salesforce-ux/design-system version` against the user's *effective* registry (npm's resolved config, exactly what `npm install` uses) succeeds, then `npm install` will succeed too — period. We do *not* require specific lines in `~/.npmrc`, and we do *not* require a `~/.npmrc` to exist at all. That respects hand-tuned configs, recognizes npm's built-in default as a valid working state, and avoids false negatives when the layout drifts from upstream.

For **Nexus-mode** machines specifically (effective registry is the Nexus mirror) there's an additional **auth-strict probe**: a direct `curl` against `https://nexus-proxy.repo.local.sfdc.net/nexus/content/repositories/npmjs-internal/` with the user's `_auth=` token, asserting HTTP 200. This catches the case where Nexus's `npm-all` group serves package metadata anonymously even with an invalid token (the original `setup-nexus-npm.sh` from commit 8baf0b2 had this latent bug — it would falsely report "ready" for stale tokens). The probe is **gated on the effective registry**, so a machine that resolves via public npm but happens to carry dormant Nexus auth lines in `~/.npmrc` is correctly read as working — we don't "fix" a user who isn't broken. Implemented via `curl -K -` so the token never appears in `ps`.

## Steps

1. **Read state.** Check `.claude/execute-state.yaml` `machine_ready.npm_packages.status`. If `ready`, tell the user setup is already done and exit.

2. **Explain the situation in plain language.** Sample script:

   > proto-kit uses the public npm registry, so for most people there's nothing to set up — npm works out of the box. I'll just confirm your machine can fetch the packages the app-shells need. (If you ever need Salesforce's internal Nexus mirror, there's an opt-in for that, but the app-shells don't require it today.)

3. **Run the helper.** The default path verifies (and, only if needed, writes) a public `~/.npmrc`. No browser, no token, no prompts in the common case:

   ```
   $CLAUDE_PROJECT_DIR/.claude/hooks/setup-nexus-npm.sh
   ```

   Opt into the full Salesforce Nexus token-mint flow (only when an internal-only `@sfdc-internal/*` dependency is in play):

   ```
   $CLAUDE_PROJECT_DIR/.claude/hooks/setup-nexus-npm.sh --nexus
   ```

   The helper handles:
   - **Behavioral idempotency.** If `npm view @salesforce-ux/design-system version` already resolves against the user's effective config — including a fresh machine with no `~/.npmrc` on npm's built-in default — the helper exits without touching anything. (For machines whose effective registry is Nexus, it additionally runs the auth-strict probe so a stale token doesn't slip through; a dormant Nexus token on a public-registry machine is correctly ignored.)
   - **Default (public) write.** When the probe doesn't already pass, write a minimal `~/.npmrc` → `registry.npmjs.org` and re-verify. No SSO, no VPN.
   - **`--nexus` pre-flight reachability check.** A 3-sec curl to `nexus-proxy.repo.local.sfdc.net`. If unreachable: skip the token mint entirely and write a public `~/.npmrc` instead. The user is unblocked without any interaction.
   - **`--nexus` token mint UI.** Opens `https://nexus-dev.data.sfdc.net/nexus/#user/usertoken` via macOS `open`. ASCII diagram of the modal so the user knows which two fields to copy ("Your user token name code" + "Your user token pass code") and which two to ignore (Maven settings.xml, base64).
   - **`--nexus` credential capture.** `NEXUS_TOKEN_ID` from stdin (echoed); `NEXUS_TOKEN_HASH` via `read -rs` (hidden, never logged, never visible to Claude).
   - **`--nexus` in-process base64 encoding.** `printf '%s' "$id:$hash" | base64`. The `printf` builtin runs in the shell process, so the token never appears in any process table or argv.
   - **`--nexus` cert bundle install.** `cp .claude/hooks/npm-sfdc-certs.pem ~/.config/nexus-npm/npm-sfdc-certs.pem`. The PEM ships in-repo (see "Why we don't download installer.js" below).
   - **Atomic `~/.npmrc` write.** Writes to a tmp file alongside the destination, then `mv` — no half-written state if the script is killed mid-write. Existing file is backed up to `~/.npmrc.proto-kit-backup-<timestamp>`.
   - **`--nexus` `NODE_EXTRA_CA_CERTS` export.** Idempotently appended to `~/.zshrc`, `~/.bashrc`, `~/.profile` if not already present. Marker comment: `# Added by proto-kit setup-nexus-npm`.
   - **`--nexus` two-part verify.** Auth-strict curl against npmjs-internal (must return 200) AND `npm view` against npm-all (must resolve the probe package). Both green → `ready`. Auth fails → exit 7 with re-mint instructions. Network fails → auto-fall-back to public mode.

4. **Re-run the SessionStart hook** (or just the npm probe) to refresh `.claude/execute-state.yaml`. The next flow that needs npm will now find `status: ready`.

## Why a script and not Claude orchestrating directly

The Nexus pass code is a credential. It must not flow through Claude's conversation context — that's an audit trail leak (logs, transcripts, mempalace, third-party telemetry). The `read -rs` boundary in the script keeps the secret on the user's machine, exactly the same trust model as `gh auth login`.

Claude says "run this script and follow the prompts," then waits. Once the script exits, Claude reads `execute-state.yaml` to confirm setup worked and proceeds.

## Why we don't download installer.js

Salesforce's official Nexus npm setup tool is `git.soma.salesforce.com/nodeforce/nexus-npms/dist/installer.js`. Earlier versions of this script downloaded that bundle at setup time (via `curl`) and ran it under `node`. That broke twice:

1. **Old `/raw/<repo>/release/dist/installer.js` URL.** Returned `404 Not Found` after upstream branch reorganization. (Commit 8baf0b2 reverted to a suspected new URL; commit 6b51ce2 tried `/pages/...`.)
2. **New `/pages/<repo>/dist/installer.js` URL.** Served by GitHub Pages. EMU/SSO instances gate static assets behind SAML — anonymous `curl` got an HTML login page back, which the script's "looks like JS" sanity check correctly rejected with the user-visible `Downloaded installer doesn't look like JavaScript` error.

Both failure modes are network/auth-environment dependent, not fixable by chasing URL variants. The fix is to remove the dependency entirely: the installer.js does four straightforward things, and we now do them inline in bash:

| installer.js does | proto-kit does |
|---|---|
| base64-encodes `username:passcode` into `_auth` token | `printf '%s' "$id:$hash" \| base64 -w 0` |
| Writes a fixed-template `~/.npmrc` | heredoc in `nexus_npmrc_body` |
| Writes a 232KB CA bundle PEM to `~/.config/nexus-npm/` | `cp .claude/hooks/npm-sfdc-certs.pem ~/.config/...` |
| Appends `NODE_EXTRA_CA_CERTS=...` to shell rc files | `ensure_line_in_file` |

The CA bundle PEM is checked into the repo at `.claude/hooks/npm-sfdc-certs.pem`. It's the verbatim string literal embedded in upstream `installer.js` — Mozilla root CAs (slow rotation) plus Salesforce internal CAs (very slow rotation). When SFDC eventually rotates a cert, re-extract from a fresh upstream installer.js — see the header comment of `npm-sfdc-certs.pem` for the exact `gh api` command.

## Status-to-message mapping

When `npm_packages.status` is not `ready`, surface this to the user:

| Status | What it means | What to say to the user | Next step |
|---|---|---|---|
| `ready` | `npm view` resolved the probe package against the effective registry (any `mode`: public, default, or a working Nexus) | _(no message — silent pass)_ | None. |
| `nexus_broken` | Effective registry is the Nexus mirror, but the token was rejected (HTTP 401/403 — usually expired) | "Your Salesforce Nexus token isn't being accepted — probably expired after an SSO password change. proto-kit only needs public packages, so the quickest fix is to point this project at public npm. Or, if you use Nexus elsewhere, we can re-mint it." | **Lightest:** project-scoped public fallback (write `app-shell/<shell>/.npmrc` → public). **Or** `setup-nexus-npm.sh --nexus` to re-mint globally. **Or** `setup-nexus-npm.sh` to switch `~/.npmrc` to public. |
| `unreachable` | The configured registry doesn't respond (DNS/timeout/refused) | "Can't reach the registry. You're likely off corporate network or VPN, or Zscaler is unhealthy." | Reconnect VPN/Zscaler; re-run `machine-readiness.sh` to refresh state. If the effective registry is Nexus and you want to keep working regardless, `setup-nexus-npm.sh` switches you to public. |
| `probe_failed` | npm couldn't resolve and the error matches neither auth nor network patterns | "npm couldn't fetch the test package and the error doesn't match a known pattern. Let's look at the npm log together." | Inspect `~/.npm/_logs/<latest>.log`; common cause is corporate proxy or Zscaler interception. |
| `missing` | npm itself is missing | "npm isn't installed. Run DevBar setup first, then come back." | Install DevBar, then re-run. |

The helper (`setup-nexus-npm.sh`, default/public) is the right answer for `nexus_broken` when the user just wants to be unblocked — it switches `~/.npmrc` to public, which is all proto-kit needs. `unreachable` and `missing` need other work first (reconnect / install npm); the helper can't fix a network or a missing binary.

## What the helper writes

**Default (public) mode:**
- If npm already resolves (built-in default or an existing working config): **nothing** — the machine is left untouched.
- Otherwise: `~/.npmrc` containing only `registry=https://registry.npmjs.org/`. No auth, no certs, no shell rc changes.
- Backup of any pre-existing `~/.npmrc` → `~/.npmrc.proto-kit-backup-<UTC-timestamp>`.

**`--nexus` mode:**
- `~/.npmrc` (mode 600) with `registry=...npm-all/`, `@sfdc-internal:registry=...npmjs-internal/`, `cafile=...`, and `:_auth=` lines for both endpoints.
- `~/.config/nexus-npm/npm-sfdc-certs.pem` (CA bundle copied from the in-repo file).
- Appends `export NODE_EXTRA_CA_CERTS=...` to `~/.zshrc`, `~/.bashrc`, `~/.profile` (idempotent).
- Backup: pre-existing `~/.npmrc` → `~/.npmrc.proto-kit-backup-<UTC-timestamp>`.

## Common failures (the helper surfaces these)

- **"Setup wrote ~/.npmrc, but Nexus rejected the token"** (`--nexus` only) — token name/pass code copied wrong, token minted against the wrong Nexus instance, or SSO state shifted between minting and first use. Re-mint and re-run. Or drop `--nexus` to use public.
- **"Auth was accepted, but 'npm view' failed"** (`--nexus` only) — the token is valid but the registry endpoint is misbehaving. Rare. Try `npm view @salesforce-ux/design-system version` manually; if still broken, use the default (public) flow.
- **`--nexus` pre-flight detected unreachable** — auto-falls-back to public mode silently. The user gets a working `~/.npmrc` for proto-kit's current app-shells without re-prompting.

## Why we don't try to automate the token mint

There is no Salesforce-internal API to mint a Nexus user token on a user's behalf without admin privileges. Sonatype's REST API supports it (`POST /service/rest/v1/security/users/{userId}/{realm}/user-token`) but only for admins. An undocumented Sonatype "wonderland" endpoint can self-mint but requires the user's raw SSO password, which defeats the purpose of user tokens entirely.

The interactive paste step is unavoidable today. If the Nexus team eventually exposes a self-service mint API or a device-code flow, this workflow can be revised.

## Success criteria

- For default (public) mode: `npm view @salesforce-ux/design-system version` succeeds against the effective registry — whether that's npm's built-in default (no `~/.npmrc` written) or an explicit `registry=https://registry.npmjs.org/` line.
- For `--nexus` mode: `~/.npmrc` contains valid `_auth=` lines for both `npm-all` and `npmjs-internal` registries, `~/.config/nexus-npm/npm-sfdc-certs.pem` exists, the auth-strict probe against `npmjs-internal/` returns 200, and `npm view @salesforce-ux/design-system version --registry=...npm-all/` succeeds.
- `.claude/execute-state.yaml` `machine_ready.npm_packages.status` updates to `ready` on next session start (or on next manual hook run).
- The user did not see, type, or otherwise expose their pass code anywhere except the helper's `read -rs` prompt (`--nexus` only).
