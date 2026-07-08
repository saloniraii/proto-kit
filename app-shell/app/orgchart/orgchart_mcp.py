#!/usr/bin/env -S uv run --quiet --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["mcp>=1.2.0"]
# ///
"""MCP server exposing Kat Holmes' org subtree as typed tools.

Launched by `uv run` via the shebang, so no install step is required.
Tools are registered below with typed args; the data lives at
data/kholmes_subtree.json next to this file.
"""
from __future__ import annotations

import sys
from pathlib import Path

# Ensure we can import orgchart_lib from this folder even when uv resolves
# the script in an ephemeral env.
sys.path.insert(0, str(Path(__file__).resolve().parent))

import orgchart_lib as L  # noqa: E402
from mcp.server.fastmcp import FastMCP  # noqa: E402

mcp = FastMCP("orgchart")


@mcp.tool()
def orgchart_stats() -> dict:
    """Summary of the loaded org subtree (root person, total count, data path)."""
    return L.stats()


@mcp.tool()
def orgchart_lookup(who: str) -> dict:
    """Look up one person by federationId, email, or 'First Last'.

    Returns name, title, type, manager, and number of direct reports.
    """
    r = L.lookup(who)
    if r is None:
        return {"error": "not found", "query": who}
    return r


@mcp.tool()
def orgchart_direct_reports(who: str) -> dict:
    """List the direct reports of a person."""
    r = L.direct_reports(who)
    if r is None:
        return {"error": "not found", "query": who}
    return {"manager": who, "directReports": r, "count": len(r)}


@mcp.tool()
def orgchart_reporting_chain(who: str) -> dict:
    """Return the reporting chain from the subtree root down to the person."""
    r = L.reporting_chain(who)
    if r is None:
        return {"error": "not found", "query": who}
    return {"chain": r, "depth": len(r) - 1}


@mcp.tool()
def orgchart_search(query: str, limit: int = 25, field: str = "any") -> dict:
    """Substring/regex search across name, title, or email.

    Args:
      query: search string (regex supported; falls back to literal on bad regex).
      limit: max hits to return (default 25).
      field: "any" | "name" | "title" | "email".
    """
    hits = L.search(query, limit=limit, field=field)
    return {"query": query, "field": field, "count": len(hits), "hits": hits}


@mcp.tool()
def orgchart_subtree(who: str, max_depth: int | None = None) -> dict:
    """Nested subtree dump rooted at `who`. `max_depth` trims deeper levels.

    Tip: start with max_depth=1 or 2 to avoid large responses.
    """
    r = L.subtree(who, max_depth=max_depth)
    if r is None:
        return {"error": "not found", "query": who}
    return r


@mcp.tool()
def orgchart_subtree_stats(who: str) -> dict:
    """Aggregate stats for a person's subtree: total headcount and max depth."""
    r = L.subtree_stats(who)
    if r is None:
        return {"error": "not found", "query": who}
    return r


if __name__ == "__main__":
    mcp.run()
