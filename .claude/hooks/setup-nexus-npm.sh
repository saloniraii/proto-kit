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
NEXUS_TOKEN_URL="https://nexus-dev.data.sfdc.net/nexus/#user/usertoken"
INSTALLER_URL="https://git.soma.salesforce.com/raw/nodeforce/nexus-npms/release/dist/installer.js"
INSTALLER_TMP="/tmp/proto-kit-nexus-installer.js"
# Probe package: a Salesforce-scoped npm package this repo's app-shells
# already depend on (see app-shell/lex-slds/package.json). Verifying we can
# resolve this through Nexus is equivalent to verifying `npm install` will
# work — no separate "is the registry up?" test needed.
PROBE_PACKAGE="@salesforce-ux/design-system"

say() { printf '%s\n' "$*"; }
err() { printf 'error: %s\n' "$*" >&2; }

# Bail fast if we're already set up. We check three things:
#   1. ~/.npmrc has both required _auth= lines (structural).
#   2. npm is installed.
#   3. We can actually resolve a real Salesforce-scoped package through Nexus
#      — proves the registry URL is correct AND the token is accepted, which
#      is the same thing `npm install` needs to succeed.
# We deliberately do NOT poke the Nexus web portal — the portal can be down
# while the npm registry endpoint works, and vice versa. Only the npm
# endpoint matters for proto-kit.
if [ -f "$HOME/.npmrc" ] \
    && grep -q "${NEXUS_HOST}/nexus/content/groups/npm-all/:_auth=" "$HOME/.npmrc" \
    && grep -q "${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/:_auth=" "$HOME/.npmrc" \
    && command -v npm >/dev/null 2>&1 \
    && npm view "$PROBE_PACKAGE" version --registry="$NEXUS_NPM_ALL" --fetch-timeout=8000 --fetch-retries=0 >/dev/null 2>&1; then
    say "Nexus npm is already set up — nothing to do."
    say "Verified: ~/.npmrc has both _auth lines, and 'npm view $PROBE_PACKAGE'"
    say "          successfully fetched metadata through $NEXUS_HOST."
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

Salesforce hosts a private mirror of npm called Nexus. Before "npm install"
can pull packages from it, you need a personal user token — basically a
long password just for npm. You generate it once from a web page, paste
two values here, and you're done. Takes about a minute.

Your token values are NOT visible to Claude. You type them directly into
this script (the pass code is hidden as you type).

────────────────────────────────────────────────────────────────────────

INTRO

# Step 1 — open the Nexus UI to the user-token page.
say "Step 1 of 3: Opening the Nexus user-token page in your browser..."
say "             $NEXUS_TOKEN_URL"
if command -v open >/dev/null 2>&1; then
    open "$NEXUS_TOKEN_URL" 2>/dev/null || true
fi

cat <<'INSTRUCTIONS'

Click-by-click in the browser:

  1. If the page shows a sign-in screen, click "Sign in with SSO" and
     finish the SSO prompt with your normal Salesforce credentials.

  2. On the User Token page, click "Access user token".

  3. You'll be asked to re-authenticate. Complete the SSO prompt again.

  4. A modal titled "User Token" pops up. It shows FOUR boxes — you only
     need the first two:

        ┌──────────────────────────────────────────────┐
        │ Your user token name code is                 │
        │   [ Gg7m9To4 ]            [Copy to Clipboard]│  ← copy THIS
        ├──────────────────────────────────────────────┤
        │ Your user token pass code is                 │
        │   [ n6BYyW2Im8…long string ]   [Copy …]      │  ← and THIS
        ├──────────────────────────────────────────────┤
        │ Use the following in your Maven settings.xml │  ← ignore
        ├──────────────────────────────────────────────┤
        │ Use the following for a base64 representation│  ← ignore
        └──────────────────────────────────────────────┘

     Use the "Copy to Clipboard" buttons — don't try to select the text
     by hand, the values can wrap weirdly.

  5. The modal auto-closes after one minute, so come back to this terminal
     and paste the values when prompted below. If it closes before you
     finish, just click "Access user token" again to re-mint.

INSTRUCTIONS

# Step 2 — capture credentials. read -s for the passcode so it doesn't echo.
printf 'Paste the "user token NAME code" (the short one, e.g. Gg7m9To4): '
read -r NEXUS_TOKEN_ID
if [ -z "$NEXUS_TOKEN_ID" ]; then
    err "No token name entered. Aborting."
    exit 3
fi

printf 'Paste the "user token PASS code" (the long one — your typing is hidden): '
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
say "Step 2 of 3: Downloading the Nexus npm installer..."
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
say "Step 3 of 3: Writing ~/.npmrc and SSL certs..."
if ! NEXUS_TOKEN_ID="$NEXUS_TOKEN_ID" NEXUS_TOKEN_HASH="$NEXUS_TOKEN_HASH" \
        node "$INSTALLER_TMP"; then
    err "The installer script failed. See its output above."
    err "Your credentials were not written to ~/.npmrc."
    rm -f "$INSTALLER_TMP"
    exit 6
fi

rm -f "$INSTALLER_TMP"

# Step 4 — verify with a real npm fetch against a Salesforce-scoped package.
# This is the same operation `npm install` does on first network round-trip,
# so a green probe proves end-to-end "npm install will succeed."
say ""
say "Verifying by fetching a real package through Nexus..."
say "  (running: npm view $PROBE_PACKAGE version)"
PROBE_STDERR=$(npm view "$PROBE_PACKAGE" version \
    --registry="$NEXUS_NPM_ALL" \
    --fetch-timeout=10000 \
    --fetch-retries=0 \
    2>&1 >/dev/null) || PROBE_RC=$?
PROBE_RC="${PROBE_RC:-0}"

if [ "$PROBE_RC" -eq 0 ]; then
    say ""
    say "✓ Nexus npm is set up correctly."
    say "  '$PROBE_PACKAGE' resolved through $NEXUS_HOST."
    say "  You can now run 'npm install' inside the app-shells."
    exit 0
fi

err ""
err "Setup wrote ~/.npmrc, but the verification fetch failed."
err "The error from npm was:"
err ""
printf '  %s\n' "$PROBE_STDERR" | head -20 >&2
err ""
case "$PROBE_STDERR" in
    *E401*|*E403*|*"401 Unauthorized"*|*"403 Forbidden"*|*"401 BASIC realm"*)
        err "This looks like an authentication failure. Most common causes:"
        err "  - Token name/pass code copied wrong (re-mint and try again)"
        err "  - Token was minted against the wrong Nexus instance"
        err "  - Salesforce SSO state shifted between minting and first use"
        err ""
        err "Re-run this script and re-mint the token if needed."
        exit 7
        ;;
    *ENOTFOUND*|*ETIMEDOUT*|*ECONNREFUSED*|*EAI_AGAIN*|*"network timeout"*)
        err "This looks like a network problem reaching $NEXUS_HOST."
        err "  - Are you connected to the corporate network or VPN?"
        err "  - Is Zscaler running and healthy?"
        err ""
        err "Reconnect and re-run this script."
        exit 8
        ;;
    *)
        err "Unrecognized failure. Full error is above."
        err "See docs/workflows/setup-nexus-npm.md for troubleshooting steps."
        exit 9
        ;;
esac
