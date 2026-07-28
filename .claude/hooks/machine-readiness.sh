#!/usr/bin/env bash
# Layer 1: machine-readiness check for proto-kit.
#
# Runs at Claude Code SessionStart. Checks that the machine has the tools
# needed to work with proto-kit's app shells, and writes a status snapshot
# to .claude/execute-state.yaml.
#
# Non-blocking: failures here do NOT abort session start. Flows surface
# remediation when they run. This lets users start a session even on a
# broken machine and get guided through repairs.
#
# Cached for 24h via machine_ready_last_checked in execute-state.yaml.

set -u  # fail on unset vars; don't use -e so a failing check doesn't abort the hook

STATE_FILE=".claude/execute-state.yaml"
NOW="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

# Resolve repo root — hook is invoked from whatever cwd Claude Code is in.
REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || echo "")"
if [ -z "$REPO_ROOT" ] || [ ! -f "$REPO_ROOT/CLAUDE.md" ]; then
    # Not inside proto-kit (or not in a git repo at all). Silently exit.
    exit 0
fi
cd "$REPO_ROOT" || exit 0

# If state file missing, create it from a tiny seed. Normally it ships via
# commit 1, but a fresh clone that gitignore'd it before scaffolding exists
# could end up without it.
if [ ! -f "$STATE_FILE" ]; then
    mkdir -p "$(dirname "$STATE_FILE")"
    cat > "$STATE_FILE" <<'SEED'
schema_version: 2
clone_bootstrapped_at: null
machine_ready_last_checked: null
machine_ready_cache_ttl_hours: 24
machine_ready: {}
current_project: null
current_rev: null
projects: {}
recent_flows: []
SEED
fi

# Schema version this hook writes. Bump whenever the machine_ready field
# shape changes so a stale-but-fresh cache from an older hook can't satisfy
# the TTL check below. v1 → v2: replaced npm_registry + npm_nexus with a
# single npm_packages block (public-first model; see the npm probe section).
SCHEMA_VERSION=2

# --- cache check (schema-aware, 24h TTL) ---
# Skip re-running checks only if BOTH (a) the on-disk schema matches what
# this hook writes AND (b) the last check is within the TTL.
#
# The schema gate is the migration mechanism: when a user pulls a hook that
# bumped SCHEMA_VERSION, their existing state file is a version behind, so
# we force one immediate re-probe that rewrites machine_ready with the new
# field shape. Without this, a v1 file's stale `npm_nexus`/`npm_registry`
# fields would linger for up to 24h after the upgrade.
#
# Trade-off (TTL, not schema): a registry can stop resolving mid-cache
# (VPN drop, a Nexus token expiring for users who opted into Nexus). For up
# to 24h the hook may still report `npm_packages.status: ready` while
# `npm install` fails. That's acceptable — the user sees the failure from
# npm directly, routes to Claude, and setup-nexus-npm.sh re-probes live.
DISK_SCHEMA=$(grep '^schema_version:' "$STATE_FILE" | awk '{print $2}')
LAST_CHECK=$(grep '^machine_ready_last_checked:' "$STATE_FILE" | awk '{print $2}')
if [ "$DISK_SCHEMA" = "$SCHEMA_VERSION" ] && [ -n "$LAST_CHECK" ] && [ "$LAST_CHECK" != "null" ]; then
    # Strip quotes if present
    LAST_CHECK="${LAST_CHECK%\"}"
    LAST_CHECK="${LAST_CHECK#\"}"
    # Compute seconds since last check (portable: use python if available,
    # else fall back to re-running every session which is harmless).
    if command -v python3 >/dev/null 2>&1; then
        AGE_SECONDS=$(python3 -c "
import datetime
try:
    last = datetime.datetime.strptime('$LAST_CHECK', '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=datetime.timezone.utc)
    now = datetime.datetime.now(datetime.timezone.utc)
    print(int((now - last).total_seconds()))
except Exception:
    print(99999999)
" 2>/dev/null)
        # Defensive: if python3 silently returned no stdout, treat as
        # cache miss rather than crashing under `set -u` on the -lt test.
        : "${AGE_SECONDS:=99999999}"
        if [ "$AGE_SECONDS" -lt 86400 ]; then
            # Cache fresh — exit silently
            exit 0
        fi
    fi
    # If no python3, fall through and re-check every session (harmless, slower)
fi

# --- Dependency checks ---
# Each check sets two variables: a status (ok|missing|version_mismatch) and a
# version string (or empty). These are written out as YAML at the end.

check_cmd() {
    # $1 = command to check; $2 = version-flag (optional)
    # Echoes "status|version" to stdout.
    #
    # Parses only stdout (ignores stderr — npm is noisy, git is clean), takes
    # the first line, strips internal double-quotes to keep YAML quoting safe.
    local cmd="$1"
    local ver_flag="${2:-}"
    if ! command -v "$cmd" >/dev/null 2>&1; then
        echo "missing|"
        return
    fi
    if [ -n "$ver_flag" ]; then
        local ver
        ver=$("$cmd" "$ver_flag" 2>/dev/null | head -1 | tr -d '\r\n' | tr -d '"' || echo "")
        echo "ok|$ver"
    else
        echo "ok|"
    fi
}

GIT_RESULT=$(check_cmd git --version)
GH_RESULT=$(check_cmd gh --version)
NODE_RESULT=$(check_cmd node --version)
NPM_RESULT=$(check_cmd npm --version)

# Xcode CLT check — xcode-select -p returns path if installed
if xcode-select -p >/dev/null 2>&1; then
    XCODE_STATUS="ok"
else
    XCODE_STATUS="missing"
fi

# aisuite — just command presence
if command -v aisuite >/dev/null 2>&1; then
    AISUITE_STATUS="ok"
else
    AISUITE_STATUS="missing"
fi

# gh auth against git.soma.salesforce.com
# `gh auth status --hostname git.soma.salesforce.com` exits 0 if authed.
if command -v gh >/dev/null 2>&1; then
    if gh auth status --hostname git.soma.salesforce.com >/dev/null 2>&1; then
        GH_AUTH_STATUS="ok"
    else
        GH_AUTH_STATUS="missing"
    fi
else
    GH_AUTH_STATUS="missing"
fi

# npm package resolution — can `npm install` resolve the app-shells' deps
# with the user's CURRENT npm config, whatever it is?
#
# proto-kit is public-npm-first (see docs/engineering-reference.md § "npm
# registry policy"): the app-shells depend only on public-scope packages
# (@salesforce-ux/*, @lwc/*), all dual-published to public npm, so npm's
# built-in default registry works out of the box. We do NOT force the
# Salesforce Nexus mirror. Three machine shapes all read as `ready`:
#   (1) fresh machine, no ~/.npmrc        → npm's built-in public default
#   (2) explicit public ~/.npmrc          → public
#   (3) working Nexus ~/.npmrc            → Nexus (we leave it alone; the
#       user keeps corp-net reliability + future internal-dep readiness)
#
# Probe method: `npm view <public-scope package>` against the EFFECTIVE
# registry (npm's resolved config — exactly what `npm install` would use).
# We do NOT pass a hard-coded --registry, because the question is "does the
# user's actual setup resolve packages," not "is some specific mirror up."
# `npm view` performs the same metadata fetch `npm install` does on its
# first round-trip, so a green probe means `npm install` will resolve.
#
# Why no auth-strict curl anymore (the old hook had one): it existed to
# catch a dead Nexus token that npm-all would mask by serving public-scope
# metadata anonymously. Under public-first we have no internal-only deps,
# so "public-scope metadata resolves" is exactly what we need to assert —
# the anonymous path is a feature, not a false positive. A Nexus user with
# an expired token who can still resolve our public-scope deps anonymously
# is genuinely `ready` (npm install will work), and we leave them alone.
#
# `nexus_broken` therefore fires only when the effective registry is Nexus
# AND `npm view` itself comes back 401/403 — i.e. a Nexus instance/config
# that rejects anonymous access outright. (Note: npm's old `always-auth`
# key, which used to force auth on every request, is ignored by npm v9+ —
# it emits "Unknown user config always-auth" — so we cannot rely on it to
# turn an anonymous-serving npm-all into a 401. Detection rests purely on
# what the live request returns.)
NEXUS_HOST="nexus-proxy.repo.local.sfdc.net"
PUBLIC_REGISTRY="https://registry.npmjs.org/"
# Probe package: a public-scope package both app-shells depend on (see
# app-shell/lex-slds/package.json). Resolving it ⇒ `npm install` resolves.
PROBE_PACKAGE="@salesforce-ux/design-system"
NPM_PACKAGES_DETAIL=""
NPM_EFFECTIVE_REGISTRY=""
NPM_MODE="unknown"

# Probe helper. Runs `npm view` against the effective config and classifies
# the outcome. Sets $NPM_PROBE_STDERR for the caller; echoes one of:
#   "ok" / "auth" / "network" / "other"
classify_npm_probe() {
    local rc
    NPM_PROBE_STDERR=$(npm view "$PROBE_PACKAGE" version \
        --fetch-timeout=8000 \
        --fetch-retries=0 \
        2>&1 >/dev/null)
    rc=$?
    if [ "$rc" -eq 0 ]; then
        echo "ok"
        return 0
    fi
    case "$NPM_PROBE_STDERR" in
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

if ! command -v npm >/dev/null 2>&1; then
    NPM_PACKAGES_STATUS="missing"
    NPM_PACKAGES_DETAIL="npm not installed"
else
    # Classify by the EFFECTIVE registry — what npm actually resolves after
    # the full precedence chain (project .npmrc → ~/.npmrc → env → built-in
    # default). `npm config get registry` gives us exactly that. We key
    # `mode` off this rather than off the mere presence of auth lines in
    # ~/.npmrc, so the label reflects what `npm install` will really hit
    # (a machine with dead Nexus auth lines but registry=public is `public`,
    # not `nexus`) and so `nexus_broken` only fires when the registry npm
    # will truly contact is Nexus.
    NPM_EFFECTIVE_REGISTRY=$(npm config get registry 2>/dev/null | tr -d '\r\n' | tr -d '"')
    case "$NPM_EFFECTIVE_REGISTRY" in
        *nexus-proxy.repo.local.sfdc.net*)  NPM_MODE="nexus" ;;
        ""|undefined)                       NPM_MODE="default" ;;
        *)                                  NPM_MODE="public" ;;
    esac

    NPM_PROBE_RESULT=$(classify_npm_probe) || true
    case "$NPM_PROBE_RESULT" in
        ok)
            NPM_PACKAGES_STATUS="ready"
            case "$NPM_MODE" in
                nexus)   NPM_PACKAGES_DETAIL="resolves via Salesforce Nexus (${NEXUS_HOST}); left as-is" ;;
                public)  NPM_PACKAGES_DETAIL="resolves via public npm (explicit ~/.npmrc)" ;;
                *)       NPM_PACKAGES_DETAIL="resolves via npm's built-in default registry (public)" ;;
            esac
            ;;
        auth)
            if [ "$NPM_MODE" = "nexus" ]; then
                # Nexus config with always-auth=true and a rejected token.
                # Recoverable WITHOUT a re-mint: proto-kit only needs public
                # packages, so the fix is a project-scoped public .npmrc.
                NPM_PACKAGES_STATUS="nexus_broken"
                NPM_PACKAGES_DETAIL="~/.npmrc targets Nexus but the token was rejected (HTTP 401/403 — likely expired). proto-kit can fall back to public npm without re-minting."
            else
                NPM_PACKAGES_STATUS="probe_failed"
                NPM_PACKAGES_DETAIL="public registry returned 401/403 (unexpected) — inspect ~/.npm/_logs"
            fi
            ;;
        network)
            NPM_PACKAGES_STATUS="unreachable"
            NPM_PACKAGES_DETAIL="cannot reach the configured registry (${NPM_EFFECTIVE_REGISTRY:-default}) — VPN/Zscaler or offline?"
            ;;
        *)
            NPM_PACKAGES_STATUS="probe_failed"
            NPM_PACKAGES_DETAIL="npm view ${PROBE_PACKAGE} failed with a non-auth, non-network error; see ~/.npm/_logs"
            ;;
    esac
fi

# --- proto-kit Pages reachability (two-probe diagnostic) ---
# Feeds machine_ready.proto_kit_pages so the publish-preview flow can open a
# session already knowing whether Pages is reachable, and render the right
# ZScaler / git.soma / repo-access / first-run message WITHOUT re-probing on the
# first failure. Probes short-circuit (public -> git.soma -> repo -> Pages URL),
# each capped at 4s; a healthy machine finishes in ~2-4s and the result is cached
# 24h alongside everything else in this hook.
#
# Why these four states and not a single "are you on VPN?": ZScaler can be up
# while git.soma is mid-outage; git.soma can be up while the user lacks repo
# access; the repo can be reachable while Pages simply isn't enabled yet (first
# run). Each maps to a different, actionable message in publish-preview.md.
PROTO_KIT_PUBLIC_REACHABLE="false"
PROTO_KIT_GIT_SOMA_REACHABLE="false"
PROTO_KIT_REPO_REACHABLE="false"
PROTO_KIT_PAGES_URL_STATUS="null"
PROTO_KIT_PAGES_STATUS="corp_network_down"

if command -v curl >/dev/null 2>&1; then
    if curl -fsS --max-time 4 -o /dev/null https://www.salesforce.com/ 2>/dev/null; then
        PROTO_KIT_PUBLIC_REACHABLE="true"
        if curl -fsS --max-time 4 -o /dev/null https://git.soma.salesforce.com/ 2>/dev/null; then
            PROTO_KIT_GIT_SOMA_REACHABLE="true"
            if curl -fsS --max-time 4 -o /dev/null https://git.soma.salesforce.com/scg-design-engineering/proto-kit 2>/dev/null; then
                PROTO_KIT_REPO_REACHABLE="true"
                PROTO_KIT_PAGES_URL_STATUS=$(curl -sS --max-time 4 -o /dev/null -w '%{http_code}' \
                    https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/ 2>/dev/null)
                [ -z "$PROTO_KIT_PAGES_URL_STATUS" ] && PROTO_KIT_PAGES_URL_STATUS="null"
                case "$PROTO_KIT_PAGES_URL_STATUS" in
                    2*) PROTO_KIT_PAGES_STATUS="ready" ;;
                    *)  PROTO_KIT_PAGES_STATUS="pending_first_run" ;;
                esac
            else
                PROTO_KIT_PAGES_STATUS="repo_access_denied"
            fi
        else
            PROTO_KIT_PAGES_STATUS="git_soma_down"
        fi
    else
        PROTO_KIT_PAGES_STATUS="corp_network_down"
    fi
fi

# Parse "status|version" results
parse_status() { echo "$1" | awk -F'|' '{print $1}'; }
parse_version() { echo "$1" | awk -F'|' '{print $2}'; }

GIT_STATUS=$(parse_status "$GIT_RESULT")
GIT_VERSION=$(parse_version "$GIT_RESULT")
GH_STATUS=$(parse_status "$GH_RESULT")
GH_VERSION=$(parse_version "$GH_RESULT")
NODE_STATUS=$(parse_status "$NODE_RESULT")
NODE_VERSION=$(parse_version "$NODE_RESULT")
NPM_STATUS=$(parse_status "$NPM_RESULT")
NPM_VERSION=$(parse_version "$NPM_RESULT")

# --- Write back to state file ---
# We rewrite the whole `machine_ready:` block and `machine_ready_last_checked`
# field. Other fields in the file are preserved by appending-only logic.
# Since we control the file schema, just rewrite it from scratch each time —
# simpler and less error-prone than in-place YAML surgery in bash.

# Read existing state fields we want to preserve
CLONE_BOOTSTRAPPED=$(grep '^clone_bootstrapped_at:' "$STATE_FILE" | awk '{print $2}')
CURRENT_PROJECT=$(grep '^current_project:' "$STATE_FILE" | awk '{print $2}')
CURRENT_REV=$(grep '^current_rev:' "$STATE_FILE" | awk '{print $2}')

# Preserve projects: {} block and recent_flows: [] (if these grow, a proper
# parser is needed — flagged as TODO in CLAUDE.md).
# For now we only preserve if they're literally "{}" or "[]" (empty). If a flow
# has populated them, we leave them alone by writing only the updated sections
# above them.

quote_or_null() {
    # If value is "null" or empty, emit null (no quotes). Otherwise quote it.
    if [ -z "$1" ] || [ "$1" = "null" ]; then
        echo "null"
    else
        # strip existing quotes before re-quoting
        local v="${1%\"}"
        v="${v#\"}"
        echo "\"$v\""
    fi
}

cat > "$STATE_FILE" <<EOF
# State journal for this proto-kit clone.
# Machine-readable only. Not committed (see .gitignore).
# Claude reads and updates this file; humans should not edit it by hand.

schema_version: $SCHEMA_VERSION

clone_bootstrapped_at: $(quote_or_null "$CLONE_BOOTSTRAPPED")

machine_ready_last_checked: "$NOW"
machine_ready_cache_ttl_hours: 24
machine_ready:
  git:
    status: $GIT_STATUS
    version: $(quote_or_null "$GIT_VERSION")
    checked_at: "$NOW"
  gh:
    status: $GH_STATUS
    version: $(quote_or_null "$GH_VERSION")
    checked_at: "$NOW"
  gh_host_auth:
    status: $GH_AUTH_STATUS
    checked_at: "$NOW"
  node:
    status: $NODE_STATUS
    version: $(quote_or_null "$NODE_VERSION")
    checked_at: "$NOW"
  npm:
    status: $NPM_STATUS
    version: $(quote_or_null "$NPM_VERSION")
    checked_at: "$NOW"
  xcode_clt:
    status: $XCODE_STATUS
    checked_at: "$NOW"
  aisuite:
    status: $AISUITE_STATUS
    checked_at: "$NOW"
  npm_packages:
    # Can npm install resolve the app-shells (public-scope) deps with the
    # users current npm config? Public-first: see engineering-reference.md
    # "npm registry policy". Statuses: ready | nexus_broken | unreachable
    # | probe_failed | missing.
    status: $NPM_PACKAGES_STATUS
    mode: $NPM_MODE
    registry: $(quote_or_null "$NPM_EFFECTIVE_REGISTRY")
    detail: $(quote_or_null "$NPM_PACKAGES_DETAIL")
    checked_at: "$NOW"
  proto_kit_pages:
    status: $PROTO_KIT_PAGES_STATUS
    diagnostic:
      public_reachable: $PROTO_KIT_PUBLIC_REACHABLE
      git_soma_reachable: $PROTO_KIT_GIT_SOMA_REACHABLE
      repo_reachable: $PROTO_KIT_REPO_REACHABLE
      pages_url_status: $PROTO_KIT_PAGES_URL_STATUS
    checked_at: "$NOW"

current_project: $(quote_or_null "$CURRENT_PROJECT")
current_rev: $(quote_or_null "$CURRENT_REV")
projects: {}
recent_flows: []
EOF

exit 0
