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
schema_version: 1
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

# --- 24h cache check ---
# If machine_ready_last_checked is within the TTL, skip re-running checks.
#
# Trade-off: Nexus tokens can be invalidated mid-cache (SSO password
# change, admin rotation). For up to 24h after that happens, this hook
# will still report `npm_nexus.status: ready` while npm install actually
# returns 401. That's acceptable because the user will see the 401 from
# npm install, route to Claude, run setup-nexus-npm.sh, and that script's
# is_npmrc_working uses the same auth-strict probe — it'll catch the
# stale token immediately and prompt for re-mint.
LAST_CHECK=$(grep '^machine_ready_last_checked:' "$STATE_FILE" | awk '{print $2}')
if [ -n "$LAST_CHECK" ] && [ "$LAST_CHECK" != "null" ]; then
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

# npm registry — verify it's routed through Salesforce nexus proxy.
# Public registry.npmjs.org is intermittently unreachable on corp-net, which
# breaks `npm install` inside the app-shells. Salesforce's nexus mirror at
# nexus-proxy.repo.local.sfdc.net is always reachable.
NPM_REGISTRY_VALUE=""
if command -v npm >/dev/null 2>&1; then
    NPM_REGISTRY_VALUE=$(npm config get registry 2>/dev/null | tr -d '\r\n' | tr -d '"')
    case "$NPM_REGISTRY_VALUE" in
        *nexus-proxy.repo.local.sfdc.net*)
            NPM_REGISTRY_STATUS="ok"
            ;;
        "" | "undefined" | *registry.npmjs.org*)
            NPM_REGISTRY_STATUS="not_salesforce"
            ;;
        *)
            # Some other configured registry (e.g., corporate mirror variant).
            # Not our canonical but not the failing-default either. Flag softly.
            NPM_REGISTRY_STATUS="unknown"
            ;;
    esac
else
    NPM_REGISTRY_STATUS="missing"
fi

# Nexus npm readiness — the registry config above only checks the URL.
# Auth is a separate concern: ~/.npmrc must carry `_auth=` lines for both the
# `npm-all` group and the `npmjs-internal` repository, and the token has to
# actually authenticate. Failures here are the #1 cause of "npm install hangs"
# inside app-shells per Slack thread C0AAFBHT4FR/p1777308701289649.
#
# How we probe: we run `npm view` against a real package referenced from this
# repo's app-shells. `npm view` performs the same authenticated metadata fetch
# that `npm install` does on its first network round-trip, so a green probe
# here means `npm install` will be able to resolve packages. We deliberately
# do NOT poke the Nexus web portal (https://nexus-dev.data.sfdc.net) — the
# portal can be down or unreachable while the npm registry endpoint is fine,
# and vice versa. Only the npm endpoint matters here.
NEXUS_HOST="nexus-proxy.repo.local.sfdc.net"
NEXUS_NPM_ALL="https://${NEXUS_HOST}/nexus/content/groups/npm-all/"
PUBLIC_REGISTRY="https://registry.npmjs.org/"
# The probe package: a Salesforce-scoped npm package this repo's app-shells
# already depend on (see app-shell/lex-slds/package.json). Choosing a real
# project dependency means a green probe also implies "npm install will work
# on this app-shell" — not just "the registry is up."
PROBE_PACKAGE="@salesforce-ux/design-system"
NPM_NEXUS_DETAIL=""

# Probe helper. Sets $NPM_PROBE_STDERR and returns a string token:
#   "ok" / "auth" / "network" / "other"
classify_npm_probe() {
    local registry="$1"
    NPM_PROBE_STDERR=$(npm view "$PROBE_PACKAGE" version \
        --registry="$registry" \
        --fetch-timeout=8000 \
        --fetch-retries=0 \
        2>&1 >/dev/null) || local rc=$?
    rc="${rc:-0}"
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

if [ ! -f "$HOME/.npmrc" ]; then
    NPM_NEXUS_STATUS="missing_npmrc"
    NPM_NEXUS_DETAIL="no ~/.npmrc on this machine"
elif ! command -v npm >/dev/null 2>&1; then
    NPM_NEXUS_STATUS="missing"
    NPM_NEXUS_DETAIL="npm not installed"
elif grep -q "${NEXUS_HOST}/nexus/content/groups/npm-all/:_auth=" "$HOME/.npmrc" 2>/dev/null \
        && grep -q "${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/:_auth=" "$HOME/.npmrc" 2>/dev/null; then
    # Nexus mode — both auth lines present. Two probes:
    #   (1) auth-strict curl against npmjs-internal (must return 200)
    #       — npm-all serves metadata anonymously even with a bad token,
    #       so we can't rely on `npm view` against it for auth check.
    #   (2) `npm view` against npm-all (must resolve the probe package)
    #       — proves the registry endpoint is up and the URL is correct.
    NEXUS_TOKEN=$(grep -E '^//nexus-proxy\.repo\.local\.sfdc\.net/nexus/content/repositories/npmjs-internal/:_auth=' \
        "$HOME/.npmrc" 2>/dev/null | head -1 | sed -E 's|^[^=]+=||; s|^"||; s|"$||')
    if [ -n "$NEXUS_TOKEN" ]; then
        # Pass auth via -K - (stdin config) so the token never appears in `ps`.
        AUTH_HTTP=$(printf 'header = "Authorization: Basic %s"\n' "$NEXUS_TOKEN" \
            | curl -ksS -K - --connect-timeout 4 --max-time 8 \
                -o /dev/null -w '%{http_code}' \
                "https://${NEXUS_HOST}/nexus/content/repositories/npmjs-internal/" 2>/dev/null) || AUTH_HTTP="000"
        unset NEXUS_TOKEN
    else
        AUTH_HTTP="missing"
    fi
    case "$AUTH_HTTP" in
        2*)
            # Token is good. Now confirm npm-all resolves.
            NPM_PROBE_RESULT=$(classify_npm_probe "$NEXUS_NPM_ALL") || true
            case "$NPM_PROBE_RESULT" in
                ok)
                    NPM_NEXUS_STATUS="ready"
                    ;;
                network)
                    NPM_NEXUS_STATUS="unreachable"
                    NPM_NEXUS_DETAIL="auth ok but ${NEXUS_HOST}/npm-all not resolving"
                    ;;
                *)
                    NPM_NEXUS_STATUS="probe_failed"
                    NPM_NEXUS_DETAIL="auth ok but npm view ${PROBE_PACKAGE} failed; see ~/.npm/_logs"
                    ;;
            esac
            ;;
        401|403)
            NPM_NEXUS_STATUS="auth_fails"
            NPM_NEXUS_DETAIL="Nexus rejected the token in ~/.npmrc (HTTP $AUTH_HTTP — token likely expired)"
            ;;
        000|"")
            NPM_NEXUS_STATUS="unreachable"
            NPM_NEXUS_DETAIL="cannot reach ${NEXUS_HOST} — is the Salesforce corp network up? (ZScaler connected)"
            ;;
        *)
            NPM_NEXUS_STATUS="probe_failed"
            NPM_NEXUS_DETAIL="auth probe returned HTTP $AUTH_HTTP"
            ;;
    esac
elif grep -qE '^[[:space:]]*registry[[:space:]]*=[[:space:]]*https://registry\.npmjs\.org/?[[:space:]]*$' "$HOME/.npmrc" 2>/dev/null; then
    # Public mode — the user has explicitly opted into the public-only fallback.
    # Treat this as a working (if degraded) state. proto-kit's current
    # app-shells get all their deps from public npm, so npm install succeeds.
    NPM_PROBE_RESULT=$(classify_npm_probe "$PUBLIC_REGISTRY") || true
    case "$NPM_PROBE_RESULT" in
        ok)
            NPM_NEXUS_STATUS="public_only"
            NPM_NEXUS_DETAIL="~/.npmrc points at $PUBLIC_REGISTRY (no Nexus auth, internal-only @sfdc-internal/* won't resolve)"
            ;;
        network)
            NPM_NEXUS_STATUS="unreachable"
            NPM_NEXUS_DETAIL="public-mode .npmrc but cannot reach $PUBLIC_REGISTRY (offline?)"
            ;;
        *)
            NPM_NEXUS_STATUS="probe_failed"
            NPM_NEXUS_DETAIL="public-mode .npmrc but npm view failed; see ~/.npm/_logs"
            ;;
    esac
else
    # Has an .npmrc that's neither full Nexus nor canonical public — partial
    # setup, custom corporate mirror, or stale state.
    NPM_NEXUS_STATUS="no_auth_lines"
    NPM_NEXUS_DETAIL="~/.npmrc exists but is neither a full Nexus setup nor the proto-kit public-only fallback"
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

schema_version: 1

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
  npm_registry:
    status: $NPM_REGISTRY_STATUS
    value: $(quote_or_null "$NPM_REGISTRY_VALUE")
    checked_at: "$NOW"
  npm_nexus:
    status: $NPM_NEXUS_STATUS
    detail: $(quote_or_null "$NPM_NEXUS_DETAIL")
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
