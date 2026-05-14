#!/usr/bin/env bash
# Guided one-time Nexus npm credential setup.
#
# Why this script exists: there is no Salesforce-internal API that mints a
# Nexus user token on a user's behalf. Sonatype's REST API can do it but only
# with admin privileges; the user-self-serve path is interactive (Nexus UI
# shows a one-time-reveal modal). So this script bridges the gap with one
# interactive paste step, then handles the rest non-interactively.
#
# Trust model: Claude Code does NOT see the token values. The user pastes
# them directly into this script's stdin (read -s, no echo). The values get
# written into ~/.npmrc by upstream installer.js and never appear in the
# Claude conversation transcript.
#
# Idempotent: safe to re-run. Detects existing-and-working setup and exits
# without prompting.

set -u

NEXUS_HOST="nexus-proxy.repo.local.sfdc.net"
NEXUS_NPM_ALL="https://${NEXUS_HOST}/nexus/content/groups/npm-all/"
NEXUS_TOKEN_URL="https://nexus.soma.salesforce.com/nexus/#user/usertoken"
INSTALLER_URL="https://git.soma.salesforce.com/raw/nodeforce/nexus-npms/release/dist/installer.js"
INSTALLER_TMP="/tmp/proto-kit-nexus-installer.js"

say() { printf '%s\n' "$*"; }
err() { printf 'error: %s\n' "$*" >&2; }

# Bail fast if we're already set up. The session-start hook computes the same
# probes, but a manual invocation should also short-circuit.
if [ -f "$HOME/.npmrc" ] \
    && grep -q "${NEXUS_HOST}/nexus/content/groups/npm-all/:_auth=" "$HOME/.npmrc" \
    && grep -q "${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/:_auth=" "$HOME/.npmrc" \
    && command -v npm >/dev/null 2>&1 \
    && npm whoami --registry="$NEXUS_NPM_ALL" >/dev/null 2>&1; then
    say "Nexus npm is already set up — nothing to do."
    say "Verified: ~/.npmrc has both _auth lines, and npm whoami succeeded against $NEXUS_NPM_ALL."
    exit 0
fi

# Prereqs.
if ! command -v node >/dev/null 2>&1; then
    err "node is not installed. Install via DevBar first, then re-run."
    exit 2
fi
if ! command -v curl >/dev/null 2>&1; then
    err "curl is not installed. This is a macOS default — something's unusual on this machine."
    exit 2
fi

cat <<'INTRO'

────────────────────────────────────────────────────────────────────────
  One-time Nexus npm setup
────────────────────────────────────────────────────────────────────────

The Salesforce internal Nexus npm registry needs a personal user token
before npm install will work. You'll get this token from the Nexus UI in
your browser (one minute), paste two values back here, and that's it.

Your token values are not visible to Claude — they go straight from your
keystrokes into installer.js.

────────────────────────────────────────────────────────────────────────

INTRO

# Step 1 — open the Nexus UI to the user-token page.
say "Step 1: Opening Nexus user-token page in your browser..."
say "         $NEXUS_TOKEN_URL"
if command -v open >/dev/null 2>&1; then
    open "$NEXUS_TOKEN_URL" 2>/dev/null || true
fi

cat <<'INSTRUCTIONS'

In the browser:
  1. Sign in if prompted (your normal Salesforce SSO).
  2. Click "Access user token" on the User Token page.
  3. Re-authenticate when asked.
  4. You'll see two values:
       - "User token name code" (8 characters, e.g. ABcd1EFg)
       - "User token pass code"  (longer string)

Come back here and paste them when prompted.

INSTRUCTIONS

# Step 2 — capture credentials. read -s for the passcode so it doesn't echo.
printf 'User token name code (NEXUS_TOKEN_ID): '
read -r NEXUS_TOKEN_ID
if [ -z "$NEXUS_TOKEN_ID" ]; then
    err "No token name entered. Aborting."
    exit 3
fi

printf 'User token pass code (NEXUS_TOKEN_HASH, hidden): '
read -rs NEXUS_TOKEN_HASH
printf '\n'
if [ -z "$NEXUS_TOKEN_HASH" ]; then
    err "No passcode entered. Aborting."
    exit 3
fi

# Step 3 — download installer.js. We deliberately download-then-execute (not
# curl-pipe-bash) so we can inspect that the file looks plausibly like JS
# before handing it to node.
say ""
say "Step 2: Downloading nexus-npms installer..."
if ! curl -k -fsSL "$INSTALLER_URL" -o "$INSTALLER_TMP"; then
    err "Could not download $INSTALLER_URL"
    err "If you're not on the Salesforce network/VPN, connect and re-run."
    exit 4
fi

# Sanity check: file should start with something that looks like a JS bundle.
if ! head -c 200 "$INSTALLER_TMP" | grep -qE '(function|var|let|const|import|require|"use strict"|/\*)'; then
    err "Downloaded installer doesn't look like JavaScript."
    err "First 200 bytes:"
    head -c 200 "$INSTALLER_TMP" >&2
    rm -f "$INSTALLER_TMP"
    exit 5
fi

# Step 4 — run the installer with credentials in env. Backup any existing
# .npmrc; installer.js does this too but belt and suspenders.
if [ -f "$HOME/.npmrc" ]; then
    BACKUP="$HOME/.npmrc.proto-kit-backup-$(date -u +%Y%m%dT%H%M%SZ)"
    cp "$HOME/.npmrc" "$BACKUP"
    say ""
    say "Backed up existing ~/.npmrc to $BACKUP"
fi

say ""
say "Step 3: Running installer (writes ~/.npmrc and SSL certs)..."
if ! NEXUS_TOKEN_ID="$NEXUS_TOKEN_ID" NEXUS_TOKEN_HASH="$NEXUS_TOKEN_HASH" \
        node "$INSTALLER_TMP"; then
    err "installer.js failed. See output above."
    err "Your credentials were not written to ~/.npmrc."
    rm -f "$INSTALLER_TMP"
    exit 6
fi

rm -f "$INSTALLER_TMP"

# Step 5 — verify.
say ""
say "Step 4: Verifying..."
if npm whoami --registry="$NEXUS_NPM_ALL" >/dev/null 2>&1; then
    WHO=$(npm whoami --registry="$NEXUS_NPM_ALL" 2>/dev/null)
    say "Nexus npm is set up — npm whoami returned: $WHO"
    say ""
    say "You can now run npm install inside the app-shells without further setup."
    exit 0
else
    err "Setup completed but npm whoami still fails."
    err "Common causes:"
    err "  - Wrong token values (re-check the Nexus UI; copy carefully)"
    err "  - SSO password changed recently — Nexus tokens may need re-issuing"
    err "  - Off corporate network / VPN"
    err "Re-run this script after checking, or see docs/workflows/setup-nexus-npm.md"
    exit 7
fi
