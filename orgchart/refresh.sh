#!/usr/bin/env bash
# refresh.sh — refresh data/kholmes_subtree.json from orgchart.it.salesforce.com
#
# Usage:
#   export ORGCHART_COOKIE='<paste Cookie header from browser>'
#   ./refresh.sh                         # defaults to kholmes@salesforce.com
#   ./refresh.sh other@salesforce.com    # different root
#
# Get the cookie:
#   1. Open https://orgchart.it.salesforce.com/?fid=kholmes@salesforce.com in Chrome.
#   2. DevTools → Network → click the hierarchy?employee_type=... request.
#   3. Right-click → Copy → Copy as cURL. Extract the -b '...' value into ORGCHART_COOKIE.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_FID="${1:-kholmes@salesforce.com}"
DATA_DIR="$HERE/data"
FULL="$DATA_DIR/full_hierarchy.json"
OUT="$DATA_DIR/kholmes_subtree.json"

if [[ -z "${ORGCHART_COOKIE:-}" ]]; then
  echo "error: set ORGCHART_COOKIE to the Cookie header from a signed-in browser session" >&2
  exit 1
fi

mkdir -p "$DATA_DIR"

echo "Fetching full hierarchy …"
curl -sS --compressed \
  -H "Accept: */*" \
  -H "Referer: https://orgchart.it.salesforce.com/?fid=$ROOT_FID" \
  -H "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36" \
  -b "$ORGCHART_COOKIE" \
  "https://orgchart.it.salesforce.com/api/employees/hierarchy?employee_type=FTE%2CCONTRACTOR" \
  -o "$FULL" -w "HTTP %{http_code} | %{size_download} bytes\n"

echo "Extracting subtree for $ROOT_FID …"
ROOT_FID="$ROOT_FID" FULL="$FULL" OUT="$OUT" python3 - <<'PY'
import json, os, sys
from pathlib import Path

full = Path(os.environ["FULL"])
out = Path(os.environ["OUT"])
root_fid = os.environ["ROOT_FID"]

data = json.loads(full.read_text())
def find(n, fid):
    if n.get("federationId") == fid: return n
    for c in n.get("directReports") or []:
        h = find(c, fid)
        if h: return h
    return None

target = find(data["hierarchy"], root_fid)
if target is None:
    print(f"error: {root_fid} not found in hierarchy", file=sys.stderr); sys.exit(2)

out.write_text(json.dumps(target, indent=2))

def count(n):
    return 1 + sum(count(c) for c in (n.get("directReports") or []))
print(f"Wrote {out} ({out.stat().st_size:,} bytes, {count(target)} people)")
PY

# Discard the 44 MB full hierarchy unless the user asked to keep it.
if [[ "${KEEP_FULL:-0}" != "1" ]]; then
  rm -f "$FULL"
fi

echo "Done."
