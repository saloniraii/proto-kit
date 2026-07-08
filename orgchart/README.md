# orgchart

Queryable snapshot of Kat Holmes' org subtree (770 people, 5 levels deep),
sourced from `orgchart.it.salesforce.com`.

Two ways to use it — pick one or both.

## 1. MCP server (preferred for Claude)

Registered in `.mcp.json` at the project root. Tools advertised:

| Tool | Purpose |
|---|---|
| `orgchart_stats` | Dataset summary |
| `orgchart_lookup(who)` | One person by fid / email / "First Last" |
| `orgchart_direct_reports(who)` | List direct reports |
| `orgchart_reporting_chain(who)` | Chain from Kat down to the person |
| `orgchart_search(query, limit=25, field="any")` | Regex/substring across name, title, email |
| `orgchart_subtree(who, max_depth=None)` | Nested tree dump (use `max_depth` to cap size) |
| `orgchart_subtree_stats(who)` | Headcount + max depth for a subtree |

The server is launched by `uv run` via the script's shebang, so no `pip install`
is needed — `uv` resolves `mcp` into an ephemeral env on first run.

Restart Claude Code after editing `.mcp.json` for the server to show up.

## 2. CLI (works from anywhere)

```bash
./orgchart.py stats
./orgchart.py lookup "Alice Example"
./orgchart.py reports kholmes@salesforce.com
./orgchart.py chain aexample@salesforce.com
./orgchart.py search "field service" --limit 10
./orgchart.py subtree kholmes@salesforce.com --depth 2
./orgchart.py subtree-stats aexample@salesforce.com
```

All commands emit JSON.

## 3. Direct file read

Everything ultimately reads `data/kholmes_subtree.json`. The tree shape:

```jsonc
{
  "federationId": "kholmes@salesforce.com",
  "firstName": "Kat", "lastName": "Holmes",
  "title": "Chief Experience & Design Officer",
  "type": "FTE",
  "directReports": [ { …same shape, recursive… } ]
}
```

## Refreshing the data

The orgchart API is SSO-gated; the cookie expires in roughly a day. To refresh:

1. Open https://orgchart.it.salesforce.com/?fid=kholmes@salesforce.com in Chrome.
2. DevTools → Network → click the `hierarchy?employee_type=FTE%2CCONTRACTOR` request.
3. Right-click → Copy → Copy as cURL. Extract the value after `-b '…'`.
4. Run:

   ```bash
   export ORGCHART_COOKIE='<paste cookie string>'
   ./refresh.sh                         # defaults to kholmes
   ./refresh.sh other@salesforce.com    # different root person
   ```

The script fetches the full company tree, slices the subtree, and discards the
44 MB intermediate file. Set `KEEP_FULL=1` to retain it.

## Files

```
orgchart/
├── README.md
├── orgchart_lib.py        # shared query logic
├── orgchart.py            # CLI
├── orgchart_mcp.py        # MCP server (uv-run shebang)
├── refresh.sh             # cookie → fresh subtree
└── data/
    └── kholmes_subtree.json
```

## Powering the Gallery's team rosters

`refresh-teams.js` at the project root uses this data as the source of truth
for **who belongs to which team**. Each cloud is anchored to one (or more)
design leader's federationId; everyone in their reporting subtree who matches
the design/UX title filter becomes a team member. Country, city, and timezone
are enriched from GUS (matched by name, case-insensitive).

### Tuning cloud anchors

Open `refresh-teams.js` → `CLOUD_ANCHORS`. To verify or change an anchor:

```bash
# Who reports to this person, directly and transitively?
./orgchart/orgchart.py subtree-stats arapp@salesforce.com

# Who are their direct reports?
./orgchart/orgchart.py reports arapp@salesforce.com

# Find a design leader by name or title
./orgchart/orgchart.py search "VP UX" --field title
./orgchart/orgchart.py search "Sales Cloud" --field title
```

Set `verified: true` on anchors you've confirmed; `refresh-teams.js` logs a
`✓` for verified anchors and `⋯` for unverified ones on each run.

Multiple anchors per cloud are supported — useful when a cloud's designers
report into several different VPs. Just add more fids to the `anchors` array.

### Who can be excluded / included

`EXCLUDE_TITLE_PATTERNS` (e.g. "Executive Assistant") and
`INCLUDE_TITLE_PATTERNS` (e.g. "UX", "Design", "Research") control the
design-roster filter. Tweak these regexes to capture more or fewer roles.

