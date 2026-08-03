#!/usr/bin/env bash
# Guided one-time npm setup for proto-kit.
#
# proto-kit is PUBLIC-NPM-FIRST. The app-shells depend only on public-scope
# packages (@salesforce-ux/*, @lwc/*), all dual-published to public npm, so
# no Salesforce-internal registry or credentials are required to prototype.
# See docs/engineering-reference.md § "npm registry policy" for why, and for
# the exact trigger that would flip proto-kit back to Nexus-required.
#
#   1. (default — "public")
#      Ensure ~/.npmrc resolves packages against public npm. If npm already
#      resolves the probe package (fresh machine on npm's built-in default,
#      or any working config), do nothing. Otherwise write a minimal
#      ~/.npmrc → registry.npmjs.org. No SSO, no VPN, no token mint.
#
#   2. --nexus (opt-in — full Salesforce Nexus setup)
#      For the future case where an app-shell takes a dependency on an
#      internal-only @sfdc-internal/* package. Pre-flight that
#      nexus-proxy.repo.local.sfdc.net is reachable; if so, walk the user
#      through minting a Nexus user token and write ~/.npmrc with auth +
#      CA bundle + NODE_EXTRA_CA_CERTS export (same shape as upstream
#      installer.js). Auto-falls-back to public if Nexus is unreachable.
#
#   3. --public (explicit public — same as the default)
#      Kept as an explicit alias so callers (and the fallback path) can
#      force public unambiguously.
#
# Idempotent: if ~/.npmrc already resolves the probe package, the script
# exits 0 without prompting — no matter what shape that .npmrc is (or even
# if there is no ~/.npmrc and npm's built-in default already works). We
# verify by behavior ("npm view succeeds"), not by structure ("has these
# specific _auth lines"). That respects hand-tuned configs and means a
# machine that already works is never touched.
#
# Why the Nexus path exists at all: there is no Salesforce-internal API that
# mints a Nexus user token without admin privileges. The user-self-serve
# path is interactive (Nexus UI shows a one-time-reveal modal). So this
# script bridges the gap with one interactive paste step, then handles
# everything else non-interactively. It is retained but no longer the
# default, ready for the day an internal-only dependency lands.
#
# Trust model: Claude Code does NOT see the token values. The user pastes
# them directly into this script's stdin (read -rs, no echo, never logged).
# The values get base64-encoded into ~/.npmrc and never appear in the
# Claude conversation transcript.
#
# Network independence: this script does NOT download anything from the
# network during setup itself. The CA bundle Node uses to trust the
# Nexus host is shipped in-repo at .claude/hooks/npm-sfdc-certs.pem. See
# that file's header for re-extract instructions if SFDC ever rotates a
# cert. The verification at the end DOES make a network call (npm view)
# — that's the whole point of "did setup actually work."

set -u

# ─── constants ──────────────────────────────────────────────────────────

NEXUS_HOST="nexus-proxy.repo.local.sfdc.net"
NEXUS_NPM_ALL="https://${NEXUS_HOST}/nexus/content/groups/npm-all/"
NEXUS_NPMJS_INTERNAL="https://${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/"
NEXUS_TOKEN_URL="https://nexus-dev.data.sfdc.net/nexus/#user/usertoken"
PUBLIC_REGISTRY="https://registry.npmjs.org/"

# Probe package: a Salesforce-scoped npm package this repo's app-shells
# already depend on (see app-shell/lex-slds/package.json). Verifying we
# can resolve this is equivalent to verifying `npm install` will work —
# no separate "is the registry up?" test needed. Note this scope is
# DUAL-published, so it resolves through both Nexus and public npm.
PROBE_PACKAGE="@salesforce-ux/design-system"

# Where the CA bundle lives in proto-kit. We copy it to ~/.config/...
# at setup time. Resolving via $CLAUDE_PROJECT_DIR (set by Claude Code)
# falls back to a path-relative lookup so this also works when run
# directly by a user from any cwd inside the repo.
PROTO_KIT_DIR="${CLAUDE_PROJECT_DIR:-$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)}"
SOURCE_PEM="${PROTO_KIT_DIR}/.claude/hooks/npm-sfdc-certs.pem"
DEST_PEM_DIR="$HOME/.config/nexus-npm"
DEST_PEM="${DEST_PEM_DIR}/npm-sfdc-certs.pem"

# ─── mode parsing ───────────────────────────────────────────────────────

MODE="public"
case "${1:-}" in
    --public|--public-only)
        MODE="public"
        ;;
    --nexus)
        MODE="nexus"
        ;;
    -h|--help)
        cat <<'EOF'
Usage: setup-nexus-npm.sh [--nexus | --public]

  (no flag)   Default. PUBLIC npm. Ensures ~/.npmrc resolves packages from
              registry.npmjs.org. No SSO, no VPN, no token mint. This is
              all proto-kit needs today — the app-shells depend only on
              public-scope packages.

  --nexus     Opt into full Salesforce Nexus setup. Mints a Nexus user
              token and writes an authenticated ~/.npmrc. Only needed if an
              app-shell takes a dependency on an internal-only
              @sfdc-internal/* package (none do today — see
              docs/engineering-reference.md § "npm registry policy").
              Auto-falls-back to public if Nexus is unreachable.

  --public    Explicitly request public mode (identical to the default).

  -h/--help   Show this help and exit.

The script is idempotent: if your current setup already resolves test
packages, nothing happens. To switch modes, delete ~/.npmrc and re-run
with the flag you want.
EOF
        exit 0
        ;;
    "")
        ;;
    *)
        printf 'unknown flag: %s\n' "$1" >&2
        printf 'try: %s --help\n' "$0" >&2
        exit 64
        ;;
esac

# ─── helpers ────────────────────────────────────────────────────────────

say() { printf '%s\n' "$*"; }
err() { printf 'error: %s\n' "$*" >&2; }

# Atomic write: read stdin, write to a tmp file alongside the destination,
# then rename. Runs in a subshell with `umask 077` so the tmp file is
# never world-readable while it briefly contains a credential. Avoids
# leaving a half-written file if the script is killed mid-write.
atomic_write() {
    local dest="$1"
    local tmp="${dest}.proto-kit-tmp-$$"
    ( umask 077 && cat > "$tmp" )
    mv "$tmp" "$dest"
}

# Backup ~/.npmrc if present. Echo backup path on stdout (or empty if
# there was no existing file). Forces 0600 on the backup so we don't
# inadvertently expose a previously-mode-600 credential file via cp's
# default mode handling on macOS.
backup_existing_npmrc() {
    if [ -f "$HOME/.npmrc" ]; then
        local backup="$HOME/.npmrc.proto-kit-backup-$(date -u +%Y%m%dT%H%M%SZ)"
        cp "$HOME/.npmrc" "$backup"
        chmod 600 "$backup" 2>/dev/null || true
        printf '%s' "$backup"
    fi
}

# Print a clear "you are now in degraded public mode" trailer — used after
# do_public_setup is called as a fallback inside do_nexus_setup. The
# public_npmrc_body header explains the same trade-off but most users
# won't `cat ~/.npmrc`, so we surface it on screen too.
announce_public_fallback() {
    say ""
    say "────────────────────────────────────────────────────────────────────────"
    say "  Heads up: you're now in PUBLIC mode (no Nexus auth)."
    say ""
    say "  This is fine for proto-kit's current app-shells — every dep they use"
    say "  is on public npm. But internal-only @sfdc-internal/* packages won't"
    say "  resolve in this mode."
    say ""
    say "  To upgrade to full Nexus mode later (reconnect VPN first):"
    say "    rm ~/.npmrc && $0"
    say "────────────────────────────────────────────────────────────────────────"
}

# Append a single line to a shell rc file ($1) only if it isn't already
# there. Creates the file if missing. Idempotent.
ensure_line_in_file() {
    local file="$1"
    local line="$2"
    [ -e "$file" ] || touch "$file"
    if ! grep -qF "$line" "$file" 2>/dev/null; then
        printf '\n# Added by proto-kit setup-nexus-npm\n%s\n' "$line" >> "$file"
    fi
}

# Run npm view against a registry. Echoes a classification token:
#   "ok"      → fetch succeeded
#   "auth"    → 401/403 (token rejected)
#   "network" → DNS / connect timeout / connection refused
#   "other"   → anything else
# Captures stderr to the global PROBE_STDERR for the caller to display.
#
# CAVEAT: Nexus's npm-all group serves package metadata anonymously, so
# this probe alone won't catch a bad token when pointed at npm-all. For
# auth-strict verification of a Nexus token, also call probe_nexus_auth.
PROBE_STDERR=""
classify_probe() {
    local registry="$1"
    local rc
    PROBE_STDERR=$(npm view "$PROBE_PACKAGE" version \
        --registry="$registry" \
        --fetch-timeout=10000 \
        --fetch-retries=0 \
        2>&1 >/dev/null)
    rc=$?
    if [ "$rc" -eq 0 ]; then
        echo "ok"
        return 0
    fi
    case "$PROBE_STDERR" in
        *E401*|*E403*|*"401 Unauthorized"*|*"403 Forbidden"*|*"401 BASIC realm"*)
            echo "auth"
            ;;
        *ENOTFOUND*|*ETIMEDOUT*|*ECONNREFUSED*|*EAI_AGAIN*|*"network timeout"*)
            echo "network"
            ;;
        *)
            echo "other"
            ;;
    esac
    return "$rc"
}

# Auth-strict probe: GET the npmjs-internal registry root with the user's
# current credentials and check the HTTP status. 200 = good token, 401/403
# = bad token, anything else = network/other. We use curl directly (not
# npm) because npm caches metadata aggressively; a stale-but-valid cache
# entry can mask an invalid token. curl always exercises auth on the wire.
#
# Reads the auth value from ~/.npmrc. If there's no Nexus auth line at
# all, returns "missing" without making a request.
probe_nexus_auth() {
    local token
    token=$(grep -E '^//nexus-proxy\.repo\.local\.sfdc\.net/nexus/content/repositories/npmjs-internal/:_auth=' \
        "$HOME/.npmrc" 2>/dev/null \
        | head -1 \
        | sed -E 's|^[^=]+=||; s|^"||; s|"$||')
    if [ -z "$token" ]; then
        echo "missing"
        return 1
    fi
    # Pass the Authorization header via `-K -` (stdin config) instead of
    # a `-H` flag so the token never appears in `ps`. `-K` reads curl
    # options from a config file; the `header = "..."` line is the same
    # as `-H "..."` but takes the value out of argv.
    local http
    http=$(printf 'header = "Authorization: Basic %s"\n' "$token" \
        | curl -ksS -K - \
            --connect-timeout 4 --max-time 8 \
            -o /dev/null -w '%{http_code}' \
            "${NEXUS_NPMJS_INTERNAL}" 2>/dev/null) || true
    case "$http" in
        2*) echo "ok"; return 0 ;;
        401|403) echo "auth"; return 2 ;;
        000|"") echo "network"; return 3 ;;
        *) echo "other"; return 4 ;;
    esac
}

# Behavioral idempotency check: does the user's CURRENT ~/.npmrc actually
# work end-to-end? Two parts:
#   (1) `npm view` must resolve the probe package against the registry
#       declared in ~/.npmrc (we pin --registry from the file rather
#       than relying on `npm config get registry`, which can be
#       overridden by `$npm_config_registry` env or a project-local
#       .npmrc if invoked from inside an app-shell).
#   (2) IF the .npmrc has a Nexus npmjs-internal auth line, the
#       auth-strict curl probe must return 200 (proves the token is
#       valid, not just that the user is hitting an anonymous metadata
#       endpoint).
is_npmrc_working() {
    command -v npm >/dev/null 2>&1 || return 1
    # Probe the EFFECTIVE registry — what npm actually resolves after the
    # full precedence chain. We do NOT require a ~/.npmrc to exist: under
    # public-first, a fresh machine with no ~/.npmrc uses npm's built-in
    # default (registry.npmjs.org), which already resolves the app-shells'
    # public-scope deps. So "no ~/.npmrc but npm view succeeds" is a
    # legitimate already-working state — leave it untouched.
    npm view "$PROBE_PACKAGE" version \
        --fetch-timeout=8000 \
        --fetch-retries=0 \
        >/dev/null 2>&1 || return 1
    # Auth-strict Nexus check — gated on the EFFECTIVE registry, not on the
    # mere presence of auth lines. Rationale: if npm resolves via public (or
    # its built-in default), a dormant/dead Nexus token in ~/.npmrc is
    # irrelevant — the user is working fine and we must not "fix" them. We
    # only run the curl probe when npm is actually pointed at Nexus, because
    # there the npm view above could have passed via Nexus's anonymous
    # public-metadata path while a stale token would still break installs of
    # any internal-scope package.
    local eff_registry
    eff_registry=$(npm config get registry 2>/dev/null | tr -d '\r\n' | tr -d '"')
    case "$eff_registry" in
        *nexus-proxy.repo.local.sfdc.net*)
            if [ -f "$HOME/.npmrc" ] \
                    && grep -q "${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/:_auth=" \
                        "$HOME/.npmrc" 2>/dev/null; then
                local result
                result=$(probe_nexus_auth) || true
                [ "$result" = "ok" ] || return 1
            fi
            ;;
    esac
    return 0
}

# Pre-flight: can we even reach the Nexus host? Uses curl with a 3-sec
# connect timeout. Any HTTP response (200/401/403/404) means reachable;
# only DNS failure / connect timeout / refused returns non-zero.
#
# Why curl and not `npm ping`: `npm ping` requires a writable .npmrc and
# isn't available in all npm versions. curl is universally present on
# macOS and Linux, and we just need a binary "TCP/TLS reachable?" answer.
preflight_nexus_reachable() {
    curl -ksS --connect-timeout 3 --max-time 5 \
        -o /dev/null \
        "https://${NEXUS_HOST}/nexus/" >/dev/null 2>&1
}

# Compose the Nexus-mode ~/.npmrc body. $1 = base64-encoded "name:passcode".
# This template mirrors what upstream installer.js writes (see
# git.soma.salesforce.com/nodeforce/nexus-npms @ release commit
# 4a877323c278a61e8ef8d6bb51a98953659d80e3 dist/installer.js) so anyone
# migrating between proto-kit and direct upstream use gets the same shape.
nexus_npmrc_body() {
    local authtoken="$1"
    local username
    username=$(id -un)
    cat <<EOF
# Note: This file was auto generated by proto-kit setup-nexus-npm.sh
# (mirrors the layout of git.soma.salesforce.com/nodeforce/nexus-npms
# installer.js so you can switch between the two without surprises).
#
# If there already was an existing .npmrc, a backup has been made next
# to it: ~/.npmrc.proto-kit-backup-<timestamp>
#
# For more registries, see:
# https://confluence.internal.salesforce.com/pages/viewpage.action?spaceKey=NEXUS&title=Nexus+NPM+Repositories

# Authentication for npm-all (the default registry, which proxies public
# npm and serves Salesforce-public scopes).
//${NEXUS_HOST}/nexus/content/groups/npm-all/:always-auth=true
//${NEXUS_HOST}/nexus/content/groups/npm-all/:_auth="${authtoken}"
//${NEXUS_HOST}/nexus/content/groups/npm-all/:email=${username}@salesforce.com

# Authentication for npmjs-internal (the @sfdc-internal scope; also the
# publish target for internal packages).
//${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/:always-auth=true
//${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/:_auth="${authtoken}"
//${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/:email=${username}@salesforce.com

# CA bundle: combination of npm's built-in roots and SFDC's self-signed
# CAs. Path must be absolute (yarn quirk).
cafile=${DEST_PEM}

# Internal Salesforce package scope (@sfdc-internal) → internal repo
@sfdc-internal:registry=${NEXUS_NPMJS_INTERNAL}

# Default registry → npm-all (which itself proxies public npm)
registry=${NEXUS_NPM_ALL}
EOF
}

# Public-only ~/.npmrc body. No auth, no certs, just point at public npm.
public_npmrc_body() {
    cat <<EOF
# Note: This file was auto generated by proto-kit setup-nexus-npm.sh
# (public mode). It points at registry.npmjs.org with no SFDC auth.
#
# Sufficient for proto-kit's current app-shells (every dep in
# app-shell/lex-slds/package.json is dual-published to public npm).
# Internal-only @sfdc-internal/* packages will NOT resolve.
#
# To switch to Nexus mode (so @sfdc-internal/* works), delete this file
# and re-run setup-nexus-npm.sh while connected to VPN.

registry=${PUBLIC_REGISTRY}
EOF
}

# ─── public-mode setup ──────────────────────────────────────────────────

do_public_setup() {
    say "Writing ~/.npmrc → $PUBLIC_REGISTRY..."
    local backup
    backup=$(backup_existing_npmrc)
    if [ -n "$backup" ]; then
        say "  ✓ Backed up existing ~/.npmrc → $backup"
    fi
    public_npmrc_body | atomic_write "$HOME/.npmrc"
    say "  ✓ ~/.npmrc"

    say ""
    say "Verifying by fetching '$PROBE_PACKAGE' from $PUBLIC_REGISTRY..."
    local result
    result=$(classify_probe "$PUBLIC_REGISTRY") || true
    case "$result" in
        ok)
            say ""
            say "✓ Public npm is set up."
            say "  '$PROBE_PACKAGE' resolved through $PUBLIC_REGISTRY."
            say "  You can now run 'npm install' inside the app-shells."
            say ""
            say "  Note: internal-only @sfdc-internal/* packages won't resolve"
            say "  in this mode. To enable them later, delete ~/.npmrc and"
            say "  re-run setup-nexus-npm.sh while on VPN."
            return 0
            ;;
        network)
            err ""
            err "Wrote ~/.npmrc but can't reach $PUBLIC_REGISTRY:"
            err ""
            printf '  %s\n' "$PROBE_STDERR" | head -5 >&2
            err ""
            err "You appear to be fully offline. Connect to any network and verify with:"
            err "  npm view $PROBE_PACKAGE version"
            return 8
            ;;
        *)
            err ""
            err "Wrote ~/.npmrc but verification failed:"
            err ""
            printf '  %s\n' "$PROBE_STDERR" | head -10 >&2
            return 9
            ;;
    esac
}

# ─── nexus-mode setup ───────────────────────────────────────────────────

do_nexus_setup() {
    if [ ! -f "$SOURCE_PEM" ]; then
        err "Missing CA bundle at $SOURCE_PEM"
        err "This file ships with proto-kit. Try 'git status' / 'git pull'"
        err "in the repo root, or re-clone."
        return 2
    fi

    cat <<'INTRO'

────────────────────────────────────────────────────────────────────────
  Nexus npm setup (opt-in)
────────────────────────────────────────────────────────────────────────

You asked for the Salesforce private npm mirror (Nexus). proto-kit doesn't
require this today — its app-shells only use public-scope packages — but
this path exists for when an app-shell needs an internal-only
@sfdc-internal/* package. If Nexus can't be reached, we fall back to public
npm so you're not left blocked.

Your token values are NEVER visible to Claude. You type them directly
into this script (the pass code is hidden as you type).

────────────────────────────────────────────────────────────────────────

INTRO

    # Step 1 of 4 — pre-flight reachability.
    say "Step 1 of 4: Checking if $NEXUS_HOST is reachable..."
    if ! preflight_nexus_reachable; then
        say "  ✗ Can't reach it — likely off VPN or Zscaler is unhealthy."
        say ""
        say "  Auto-falling back to public npm. proto-kit's current app-shells"
        say "  pull every dependency from public npm anyway, so this should"
        say "  unblock you immediately."
        say ""
        do_public_setup
        local rc=$?
        announce_public_fallback
        return "$rc"
    fi
    say "  ✓ reachable."
    say ""

    # Step 2 of 4 — open token UI, prompt for tokens.
    say "Step 2 of 4: Opening the Nexus user-token page in your browser..."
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

    printf 'Paste the "user token NAME code" (the short one, e.g. Gg7m9To4): '
    read -r NEXUS_TOKEN_ID
    if [ -z "${NEXUS_TOKEN_ID:-}" ]; then
        err "No token name entered. Aborting."
        err ""
        err "If you'd rather skip Nexus entirely, run:"
        err "  $0 --public"
        return 3
    fi

    printf 'Paste the "user token PASS code" (the long one — your typing is hidden): '
    read -rs NEXUS_TOKEN_HASH
    printf '\n'
    if [ -z "${NEXUS_TOKEN_HASH:-}" ]; then
        err "No passcode entered. Aborting."
        err ""
        err "If you'd rather skip Nexus entirely, run:"
        err "  $0 --public"
        return 3
    fi

    # Step 3 of 4 — write .npmrc, cert bundle, rc-file exports.
    say ""
    say "Step 3 of 4: Writing ~/.npmrc, CA bundle, and shell rc exports..."

    # base64-encode "name:passcode". macOS base64 wraps long lines by
    # default; pass -w 0 if available (GNU coreutils), else strip newlines
    # manually.
    local raw_auth="${NEXUS_TOKEN_ID}:${NEXUS_TOKEN_HASH}"
    local authtoken
    if printf '%s' "$raw_auth" | base64 -w 0 >/dev/null 2>&1; then
        authtoken=$(printf '%s' "$raw_auth" | base64 -w 0)
    else
        authtoken=$(printf '%s' "$raw_auth" | base64 | tr -d '\n')
    fi
    unset raw_auth NEXUS_TOKEN_ID NEXUS_TOKEN_HASH

    # Cert bundle into ~/.config/nexus-npm/. We always write to the
    # non-legacy default path. installer.js prefers ~/npm-sfdc-certs.pem
    # if it already exists; we don't bother with that compat — it's
    # been deprecated upstream for years.
    mkdir -p "$DEST_PEM_DIR"
    cp "$SOURCE_PEM" "$DEST_PEM"
    say "  ✓ CA bundle → $DEST_PEM"

    # Backup existing .npmrc, then atomically write the new one.
    local backup
    backup=$(backup_existing_npmrc)
    if [ -n "$backup" ]; then
        say "  ✓ Backed up existing ~/.npmrc → $backup"
    fi
    nexus_npmrc_body "$authtoken" | atomic_write "$HOME/.npmrc"
    unset authtoken
    chmod 600 "$HOME/.npmrc" 2>/dev/null || true
    say "  ✓ ~/.npmrc"

    # NODE_EXTRA_CA_CERTS export in shell rc files. Idempotent.
    local export_line="export NODE_EXTRA_CA_CERTS=\"$DEST_PEM\""
    for rcfile in "$HOME/.zshrc" "$HOME/.bashrc" "$HOME/.profile"; do
        ensure_line_in_file "$rcfile" "$export_line"
    done
    say "  ✓ NODE_EXTRA_CA_CERTS in ~/.zshrc, ~/.bashrc, ~/.profile"

    # Also export it for the rest of THIS process (the verify step uses it).
    export NODE_EXTRA_CA_CERTS="$DEST_PEM"

    # Step 4 of 4 — two-part verify:
    #   (a) the auth-strict curl probe — does Nexus accept this token?
    #   (b) `npm view` against npm-all — does the registry URL resolve?
    # We do (a) first because it's the more sensitive test (catches
    # invalid tokens that npm-all would otherwise serve anonymously).
    say ""
    say "Step 4 of 4: Verifying token + registry..."

    local auth_result
    auth_result=$(probe_nexus_auth) || true
    case "$auth_result" in
        ok)
            say "  ✓ token accepted by Nexus npmjs-internal"
            ;;
        auth)
            err ""
            err "Setup wrote ~/.npmrc, but Nexus rejected the token (HTTP 401/403)."
            err ""
            err "Most common causes:"
            err "  - Token name/pass code copied wrong (re-mint and try again)"
            err "  - Token was minted against the wrong Nexus instance"
            err "  - Salesforce SSO state shifted between minting and first use"
            err ""
            err "Re-run this script and re-mint the token. Or skip Nexus and use"
            err "public npm (works for proto-kit's current app-shells):"
            err "  rm ~/.npmrc && $0 --public"
            return 7
            ;;
        network)
            err ""
            err "Pre-flight passed but auth verify failed with a network error."
            err "Falling back to public npm to unblock you..."
            err ""
            do_public_setup
            local rc=$?
            announce_public_fallback
            return "$rc"
            ;;
        *)
            err ""
            err "Auth probe returned an unexpected response."
            err "Falling back to public npm to unblock you..."
            err ""
            do_public_setup
            local rc=$?
            announce_public_fallback
            return "$rc"
            ;;
    esac

    # Auth is good. Now confirm npm view through npm-all also works,
    # since that's the actual code path `npm install` uses.
    local view_result
    view_result=$(classify_probe "$NEXUS_NPM_ALL") || true
    case "$view_result" in
        ok)
            say "  ✓ '$PROBE_PACKAGE' resolved through npm-all"
            say ""
            say "✓ Nexus npm is set up correctly."
            say "  You can now run 'npm install' inside the app-shells."
            return 0
            ;;
        network|*)
            err ""
            err "Auth was accepted, but 'npm view $PROBE_PACKAGE' failed:"
            err ""
            printf '  %s\n' "$PROBE_STDERR" | head -10 >&2
            err ""
            err "Your token is valid but the registry endpoint is misbehaving."
            err "Try: npm view $PROBE_PACKAGE version"
            err "If still broken: $0 --public"
            return 9
            ;;
    esac
}

# ─── main ───────────────────────────────────────────────────────────────

if ! command -v npm >/dev/null 2>&1; then
    err "npm is not installed. Install Node.js via DevBar first, then re-run."
    exit 2
fi

# Behavioral idempotency: if npm already resolves the probe with the
# current config, the setup works — leave it alone. Honors hand-tuned
# configs, recognizes a fresh machine whose built-in default already works,
# and avoids re-prompting on every session start.
if is_npmrc_working; then
    if [ -f "$HOME/.npmrc" ]; then
        say "Your npm is already set up — '$PROBE_PACKAGE' resolves through"
        say "your current ~/.npmrc registry. Nothing to do."
        say ""
        say "(To switch modes, delete ~/.npmrc and re-run.)"
    else
        say "Your npm is already working — '$PROBE_PACKAGE' resolves through"
        say "npm's built-in default (public) registry. No ~/.npmrc needed."
        say ""
        say "(To pin Salesforce Nexus instead, run: $0 --nexus)"
    fi
    exit 0
fi

# Mode dispatch. Public is the default; Nexus is opt-in via --nexus.
if [ "$MODE" = "nexus" ]; then
    # Opt-in Salesforce Nexus path. do_nexus_setup handles its own
    # public auto-fallback if Nexus turns out to be unreachable.
    do_nexus_setup
    exit $?
fi

# Default path: public npm.
cat <<'INTRO'

────────────────────────────────────────────────────────────────────────
  npm setup — public npm (proto-kit default)
────────────────────────────────────────────────────────────────────────

Pointing ~/.npmrc at the public npm registry (registry.npmjs.org).
No Salesforce SSO, no VPN, no token required — this is all proto-kit's
app-shells need today.

(If a future app-shell needs internal-only @sfdc-internal/* packages,
re-run with --nexus. See docs/engineering-reference.md § "npm registry
policy".)

INTRO
do_public_setup
exit $?
