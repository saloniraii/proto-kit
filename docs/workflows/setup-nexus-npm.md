# Helper — Set up npm credentials

A one-time setup that lets `npm install` succeed inside `app-shell/lex-slds/` and `app-shell/slack/`. The setup tries Salesforce's private Nexus mirror first and **automatically falls back to public npm** if Nexus isn't reachable. Either path leaves the user able to run `npm install` against the app-shells; the difference is only that public mode can't resolve internal-only `@sfdc-internal/*` packages — and proto-kit's app-shells today don't depend on any.

**User patterns that route here:**
- "npm install isn't working"
- "I'm getting a 401 from nexus"
- "set up nexus" / "set up my npm"
- Implicitly: any flow that detects `machine_ready.npm_nexus.status` is not `ready` or `public_only` in `.claude/execute-state.yaml`.

## When to invoke

This flow is invoked automatically by:
- **Layer 1 / SessionStart hook** — sets `machine_ready.npm_nexus.status` in `.claude/execute-state.yaml`. Statuses: `ready`, `public_only`, `missing_npmrc`, `no_auth_lines`, `auth_fails`, `unreachable`, `probe_failed`, `missing`.
- **`create-new-project.md` step 5** — gates on `npm_nexus.status` being `ready` or `public_only` before writing `.npmrc` for app-shells. If neither, runs this flow first.
- **Direct user request** — when a user says "my npm is broken" or similar.

Do NOT run this every session. The setup is durable; once done, it's done until either (a) the user changes their SSO password, (b) they manually rotate the Nexus token, or (c) the public-npm fallback was used while off VPN and the user is now on VPN and wants to upgrade. The behavioral idempotency check in the script handles "already-working" cases without prompting.

## How readiness is actually verified

The Layer 1 hook and the helper script use **behavioral verification**, not pattern-matching: if `npm view @salesforce-ux/design-system version` against the user's currently-configured registry succeeds, then `npm install` will succeed too — period. We do *not* check for specific lines in `~/.npmrc`. That respects hand-tuned configs (a user mixing Nexus for some scopes and public for others) and avoids false negatives when the layout drifts from upstream.

For Nexus-mode setups specifically there's an additional **auth-strict probe**: a direct `curl` against `https://nexus-proxy.repo.local.sfdc.net/nexus/content/repositories/npmjs-internal/` with the user's `_auth=` token, asserting HTTP 200. This catches the case where Nexus's `npm-all` group serves package metadata anonymously even with an invalid token (the original `setup-nexus-npm.sh` from commit 8baf0b2 had this latent bug — it would falsely report "ready" for stale tokens). The auth-strict probe is implemented via `curl -K -` so the token never appears in `ps`.

## Steps

1. **Read state.** Check `.claude/execute-state.yaml` `machine_ready.npm_nexus.status`. If `ready` or `public_only`, tell the user setup is already done and exit.

2. **Explain the situation in plain language.** Sample script:

   > Salesforce hosts a private mirror of npm called Nexus. We'll try it first; if it can't be reached (off VPN, Zscaler down) we'll silently fall back to public npm. Either path will let you run `npm install`.

3. **Run the helper.** It pre-flight-checks reachability, opens the Nexus UI in the user's browser if reachable, walks them through the click-by-click steps, prompts for the two values, writes everything into place, and verifies end-to-end:

   ```
   $CLAUDE_PROJECT_DIR/.claude/hooks/setup-nexus-npm.sh
   ```

   Forced public mode (skip the Nexus attempt entirely):

   ```
   $CLAUDE_PROJECT_DIR/.claude/hooks/setup-nexus-npm.sh --public
   ```

   The helper handles:
   - **Behavioral idempotency.** If `npm view @salesforce-ux/design-system version` already works against the user's existing `~/.npmrc`, the helper exits without touching anything. (For Nexus-mode `.npmrc` files, it additionally runs the auth-strict probe so a stale token doesn't slip through.)
   - **Pre-flight reachability check.** A 3-sec curl to `nexus-proxy.repo.local.sfdc.net`. If unreachable: skip the token mint entirely and write a public-only `~/.npmrc` instead. The user is unblocked without any interaction.
   - **Token mint UI.** Opens `https://nexus-dev.data.sfdc.net/nexus/#user/usertoken` via macOS `open`. ASCII diagram of the modal so the user knows which two fields to copy ("Your user token name code" + "Your user token pass code") and which two to ignore (Maven settings.xml, base64).
   - **Credential capture.** `NEXUS_TOKEN_ID` from stdin (echoed); `NEXUS_TOKEN_HASH` via `read -rs` (hidden, never logged, never visible to Claude).
   - **In-process base64 encoding.** `printf '%s' "$id:$hash" | base64`. The `printf` builtin runs in the shell process, so the token never appears in any process table or argv.
   - **Cert bundle install.** `cp .claude/hooks/npm-sfdc-certs.pem ~/.config/nexus-npm/npm-sfdc-certs.pem`. The PEM ships in-repo (see "Why we don't download installer.js" below).
   - **Atomic `~/.npmrc` write.** Writes to a tmp file alongside the destination, then `mv` — no half-written state if the script is killed mid-write. Existing file is backed up to `~/.npmrc.proto-kit-backup-<timestamp>`.
   - **`NODE_EXTRA_CA_CERTS` export.** Idempotently appended to `~/.zshrc`, `~/.bashrc`, `~/.profile` if not already present. Marker comment: `# Added by proto-kit setup-nexus-npm`.
   - **Two-part Nexus verify.** Auth-strict curl against npmjs-internal (must return 200) AND `npm view` against npm-all (must resolve the probe package). Both green → `ready`. Auth fails → exit 7 with re-mint instructions. Network fails → auto-fall-back to public mode.

4. **Re-run the SessionStart hook** (or just the npm_nexus probe) to refresh `.claude/execute-state.yaml`. The next flow that needs npm will now find `status: ready` or `status: public_only`.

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

When `npm_nexus.status` is not `ready`, surface this to the user:

| Status | What it means | What to say to the user | Next step |
|---|---|---|---|
| `ready` | `~/.npmrc` is full Nexus mode AND the auth-strict probe returned 200 AND `npm view` succeeded | _(no message — silent pass)_ | None. |
| `public_only` | `~/.npmrc` points at `registry.npmjs.org` and `npm view` succeeded | _(no message — silent pass; mention only if user explicitly asks why @sfdc-internal/* doesn't resolve)_ | None unless user wants to upgrade to Nexus. |
| `missing_npmrc` | No `~/.npmrc` at all | "Your machine has never been set up for npm. Quick fix — about a minute." | Run `setup-nexus-npm.sh` (default flow auto-picks Nexus or public based on connectivity). |
| `no_auth_lines` | `.npmrc` exists but is neither full Nexus nor canonical public-only | "Your `~/.npmrc` looks partial — likely set up by hand or interrupted mid-setup. We'll re-run setup to fix it." | Run `setup-nexus-npm.sh` (it'll back up the existing file before overwriting). |
| `auth_fails` | Nexus-mode `.npmrc` but Nexus rejected the token | "Your Nexus token isn't being accepted. Probably expired (often after an SSO password change). Let's re-mint." | Run `setup-nexus-npm.sh` to re-mint and re-write. |
| `unreachable` | `.npmrc` looks fine but the configured registry doesn't respond (DNS/timeout/refused) | "Can't reach the registry. You're likely off corporate network or VPN, or Zscaler is unhealthy." | Reconnect VPN/Zscaler; re-run `machine-readiness.sh` to refresh state. Do NOT re-mint a token — the existing one is fine. If user wants to keep working offline-of-VPN, run `setup-nexus-npm.sh --public`. |
| `probe_failed` | npm couldn't talk to the registry and the error doesn't match a known pattern | "npm couldn't talk to the registry and the error doesn't match a known pattern. Let's look at the npm log together." | Inspect `~/.npm/_logs/<latest>.log`; common cause is corporate proxy or Zscaler interception. Last resort: `setup-nexus-npm.sh --public`. |
| `missing` | npm itself is missing | "npm isn't installed. Run DevBar setup first, then come back." | Install DevBar, then re-run. |

The helper (`setup-nexus-npm.sh`) is the right answer for `missing_npmrc`, `no_auth_lines`, and `auth_fails` — they're all "the user needs a working `~/.npmrc`," and the helper is idempotent and self-correcting. `unreachable` and `missing` need other work first; running the helper without VPN will succeed (via the public-mode fallback) but doesn't restore Nexus access — that needs reconnecting first.

## What the helper writes

**Nexus mode:**
- `~/.npmrc` (mode 600) with `registry=...npm-all/`, `@sfdc-internal:registry=...npmjs-internal/`, `cafile=...`, and `:_auth=` lines for both endpoints.
- `~/.config/nexus-npm/npm-sfdc-certs.pem` (CA bundle copied from the in-repo file).
- Appends `export NODE_EXTRA_CA_CERTS=...` to `~/.zshrc`, `~/.bashrc`, `~/.profile` (idempotent).
- Backup: pre-existing `~/.npmrc` → `~/.npmrc.proto-kit-backup-<UTC-timestamp>`.

**Public mode:**
- `~/.npmrc` containing only `registry=https://registry.npmjs.org/`. No auth, no certs, no shell rc changes.
- Backup of any pre-existing `~/.npmrc`, same as above.

## Common failures (the helper surfaces these)

- **"Setup wrote ~/.npmrc, but Nexus rejected the token"** — token name/pass code copied wrong, token minted against the wrong Nexus instance, or SSO state shifted between minting and first use. Re-mint and re-run. Or use `--public` to skip Nexus.
- **"Auth was accepted, but 'npm view' failed"** — the token is valid but the registry endpoint is misbehaving. Rare. Try `npm view @salesforce-ux/design-system version` manually; if still broken, fall back to `--public`.
- **Pre-flight detected unreachable** — auto-falls-back to public mode silently. The user gets a working `~/.npmrc` for proto-kit's current app-shells without re-prompting. To upgrade later: reconnect VPN, `rm ~/.npmrc`, re-run `setup-nexus-npm.sh`.

## Why we don't try to automate the token mint

There is no Salesforce-internal API to mint a Nexus user token on a user's behalf without admin privileges. Sonatype's REST API supports it (`POST /service/rest/v1/security/users/{userId}/{realm}/user-token`) but only for admins. An undocumented Sonatype "wonderland" endpoint can self-mint but requires the user's raw SSO password, which defeats the purpose of user tokens entirely.

The interactive paste step is unavoidable today. If the Nexus team eventually exposes a self-service mint API or a device-code flow, this workflow can be revised.

## Success criteria

- For Nexus mode: `~/.npmrc` contains valid `_auth=` lines for both `npm-all` and `npmjs-internal` registries, `~/.config/nexus-npm/npm-sfdc-certs.pem` exists, the auth-strict probe against `npmjs-internal/` returns 200, and `npm view @salesforce-ux/design-system version --registry=...npm-all/` succeeds.
- For public mode: `~/.npmrc` points at `registry.npmjs.org` and `npm view @salesforce-ux/design-system version` succeeds.
- `.claude/execute-state.yaml` `machine_ready.npm_nexus.status` updates to `ready` or `public_only` on next session start (or on next manual hook run).
- The user did not see, type, or otherwise expose their pass code anywhere except the helper's `read -rs` prompt.
