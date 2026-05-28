# Helper — Set up Nexus npm credentials

A one-time setup that lets `npm install` succeed inside `app-shell/lex-slds/` and `app-shell/slack/`. Without this, every project's first `npm install` fails with `E401 BASIC realm="Sonatype Nexus Repository Manager"` and the user is stuck.

**User patterns that route here:**
- "npm install isn't working"
- "I'm getting a 401 from nexus"
- "set up nexus" / "set up my npm"
- Implicitly: any flow that detects `machine_ready.npm_nexus.status != ready` in `.claude/execute-state.yaml`.

## When to invoke

This flow is invoked automatically by:
- **Layer 1 / SessionStart hook** — sets `machine_ready.npm_nexus.status` in `.claude/execute-state.yaml`. Statuses: `ready`, `missing_npmrc`, `no_auth_lines`, `auth_fails`, `unreachable`, `probe_failed`, `missing`.
- **`create-new-project.md` step 5** — gates on `npm_nexus.status == ready` before writing `.npmrc` for app-shells. If not ready, runs this flow first.
- **Direct user request** — when a user says "my npm is broken" or similar.

Do NOT run this every session. The setup is durable; once done, it's done until either (a) the user changes their SSO password, or (b) they manually rotate the Nexus token. The idempotent fast-path in the helper script handles the "already-set-up" case gracefully.

## How readiness is actually verified

The Layer 1 hook and the helper script both verify Nexus by running `npm view @salesforce-ux/design-system version --registry=<nexus npm-all URL>`. This is the same authenticated metadata fetch that `npm install` performs on its first network round-trip — so a green probe means `npm install` against the app-shells will work, not just "the registry is up."

We deliberately do **not** test by hitting the Nexus *web portal* (`https://nexus-dev.data.sfdc.net`). The portal can be down or unreachable while the npm endpoint at `nexus-proxy.repo.local.sfdc.net` is fine, and vice versa. Only the npm endpoint matters for proto-kit.

## Steps

1. **Read state.** Check `.claude/execute-state.yaml` `machine_ready.npm_nexus.status`. If `ready`, tell the user setup is already done and exit.

2. **Explain the situation in plain language.** Sample script:

   > Salesforce hosts a private mirror of npm called Nexus. Before `npm install` can pull packages from it, you need a personal "user token" — like a long password specifically for npm. You generate it once from a Salesforce web page and paste it back here. Takes about a minute.

3. **Run the helper.** The helper opens the Nexus UI in the user's browser, walks them through the click-by-click steps, prompts for the two values, runs the installer, and then verifies by fetching a real package:

   ```
   $CLAUDE_PROJECT_DIR/.claude/hooks/setup-nexus-npm.sh
   ```

   The helper handles:
   - Opening `https://nexus-dev.data.sfdc.net/nexus/#user/usertoken` via `open` (macOS).
   - Showing an ASCII diagram of the modal so the user knows which two fields to copy ("Your user token name code" + "Your user token pass code") and which two to ignore (Maven settings.xml, base64).
   - Capturing `NEXUS_TOKEN_ID` and `NEXUS_TOKEN_HASH` from the user's stdin (the passcode is read with `read -s`, never echoed and never visible to Claude).
   - Downloading `installer.js` from `git.soma.salesforce.com/pages/nodeforce/nexus-npms/release/dist/installer.js` to `/tmp` and sanity-checking it before running.
   - Backing up any existing `~/.npmrc`.
   - Running installer.js with the credentials in env vars (so they don't appear in process tables or shell history).
   - Verifying with `npm view @salesforce-ux/design-system version` against the Nexus npm-all registry, and classifying any failure (`E401/E403` → auth issue, `ENOTFOUND/ETIMEDOUT` → network/VPN issue, anything else → see logs).

4. **Re-run the SessionStart hook** (or just the npm_nexus probe) to refresh `.claude/execute-state.yaml`. The next flow that needs Nexus will now find `status: ready`.

## Why a script and not Claude orchestrating directly

The Nexus pass code is a credential. It must not flow through Claude's conversation context — that's an audit trail leak (logs, transcripts, mempalace, third-party telemetry). The `read -s` boundary in the script keeps the secret on the user's machine, exactly the same trust model as `gh auth login`.

Claude says "run this script and follow the prompts," then waits. Once the script exits, Claude reads `execute-state.yaml` to confirm setup worked and proceeds.

## Status-to-message mapping

When `npm_nexus.status` is not `ready`, surface this to the user:

| Status | What it means | What to say to the user | Next step |
|---|---|---|---|
| `ready` | `~/.npmrc` is correct AND `npm view` resolved a real Salesforce-scoped package end-to-end | _(no message — silent pass)_ | None. |
| `missing_npmrc` | No `~/.npmrc` at all | "Your machine has never been set up for Salesforce's internal npm. Quick one-time fix — about a minute." | Run `setup-nexus-npm.sh` (full mint + install). |
| `no_auth_lines` | `.npmrc` exists but is missing one or both `_auth=` lines for Nexus | "Your `~/.npmrc` is incomplete — likely set up partially in the past. We'll re-run the setup to fill in what's missing." | Run `setup-nexus-npm.sh` (it'll back up the existing file before overwriting). |
| `auth_fails` | `.npmrc` looks complete but `npm view` returned `E401`/`E403` from Nexus | "Your Nexus token isn't being accepted. This usually means it expired (often after an SSO password change), or the values were copy-pasted wrong. Let's re-mint." | Run `setup-nexus-npm.sh` to re-mint and re-write. |
| `unreachable` | `npm view` failed with `ENOTFOUND`/`ETIMEDOUT`/`ECONNREFUSED` against `nexus-proxy.repo.local.sfdc.net` | "Can't reach the Nexus npm host. You're likely off corporate network or VPN, or Zscaler is unhealthy. Connect and we'll try again." | Reconnect VPN/Zscaler; re-run `machine-readiness.sh` to refresh state. Do NOT re-mint a token — the existing one is fine. |
| `probe_failed` | `npm view` failed with an error npm didn't classify as auth-or-network | "npm couldn't talk to Nexus and the error doesn't match a known pattern. Let's look at the npm log together." | Inspect `~/.npm/_logs/<latest>.log`; common cause is corporate proxy or Zscaler interception. |
| `missing` | npm itself is missing | "npm isn't installed. Run DevBar setup first, then come back." | Install DevBar, then re-run. |

The helper (`setup-nexus-npm.sh`) is the right answer for `missing_npmrc`, `no_auth_lines`, and `auth_fails` — they're all "the user needs a working token in `~/.npmrc`," and the helper is idempotent. `unreachable` and `missing` need other work first; running the helper would be a wasted token mint.

## What the helper writes

`installer.js` (from `nodeforce/nexus-npms`) writes:

- `~/.npmrc` with `registry=`, `@sfdc-internal:registry=`, `cafile=`, and `:_auth=` lines for both `groups/npm-all/` and `repositories/npmjs-internal/`.
- `~/.config/nexus-npm/npm-sfdc-certs.pem` (Salesforce CA bundle).
- Appends `export NODE_EXTRA_CA_CERTS=...` to the user's shell rc files (`.zshrc`, `.bashrc`, `.profile`) if not already present.

A pre-existing `~/.npmrc` is backed up to `~/.npmrc.proto-kit-backup-<timestamp>` by the helper before the installer runs.

## Common failures (the helper surfaces these)

- **"Could not download installer"** — usually off VPN, or git.soma SSO not authed. The flow's Layer 1 check for `gh_host_auth` should catch this earlier; if it surfaces here, point at `remediation.md` for `gh auth login --hostname git.soma.salesforce.com`.
- **"Setup completed but npm whoami still fails"** — the user pasted the values incorrectly, or the token they generated was for a different Nexus instance, or their SSO state shifted between minting and first use. Re-mint and re-run.
- **"Downloaded installer doesn't look like JavaScript"** — git.soma served an HTML login page instead of the raw file (SSO redirect). The helper exits without running anything; user needs to `gh auth login --hostname git.soma.salesforce.com` first.

## Why we don't try to automate the token mint

There is no Salesforce-internal API to mint a Nexus user token on a user's behalf without admin privileges. Sonatype's REST API supports it (`POST /service/rest/v1/security/users/{userId}/{realm}/user-token`) but only for admins. An undocumented Sonatype "wonderland" endpoint can self-mint but requires the user's raw SSO password, which defeats the purpose of user tokens entirely.

The interactive paste step is unavoidable today. If the Nexus team eventually exposes a self-service mint API or a device-code flow, this workflow can be revised.

## Success criteria

- `~/.npmrc` contains valid `_auth=` lines for both `npm-all` and `npmjs-internal` registries.
- `npm view @salesforce-ux/design-system version --registry=https://nexus-proxy.repo.local.sfdc.net/nexus/content/groups/npm-all/` succeeds (returns a version string).
- `.claude/execute-state.yaml` `machine_ready.npm_nexus.status` updates to `ready` on next session start (or on next manual hook run).
- The user did not see, type, or otherwise expose their pass code anywhere except the helper's read prompt.
