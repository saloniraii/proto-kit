"""Shared org-chart query library.

Backs both the CLI (`orgchart.py`) and the MCP server (`orgchart_mcp.py`).

Data source: data/kholmes_subtree.json — the subtree rooted at Kat Holmes,
fetched from orgchart.it.salesforce.com. See REFRESH.md to refresh.
"""
from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any, Iterator

DATA_PATH = Path(__file__).parent / "data" / "kholmes_subtree.json"


# ---------- Loading & indexing ----------

@lru_cache(maxsize=1)
def _load() -> dict:
    """Load the subtree JSON once per process."""
    return json.loads(DATA_PATH.read_text())


@lru_cache(maxsize=1)
def _index() -> tuple[dict[str, dict], dict[str, str | None]]:
    """Build (fid -> node, fid -> manager_fid) indexes by walking the tree once.

    Each stored node is a shallow copy with `directReports` replaced by a list
    of child federationIds so nodes stay small and JSON-serializable.
    """
    by_fid: dict[str, dict] = {}
    parent_of: dict[str, str | None] = {}

    def walk(n: dict, parent_fid: str | None) -> None:
        fid = n["federationId"]
        flat = {k: v for k, v in n.items() if k != "directReports"}
        flat["directReportFids"] = [c["federationId"] for c in n.get("directReports") or []]
        by_fid[fid] = flat
        parent_of[fid] = parent_fid
        for child in n.get("directReports") or []:
            walk(child, fid)

    walk(_load(), None)
    return by_fid, parent_of


def _nodes() -> dict[str, dict]:
    return _index()[0]


def _parents() -> dict[str, str | None]:
    return _index()[1]


# ---------- Helpers ----------

def _fid_for(identifier: str) -> str | None:
    """Accept a federationId, email, or 'First Last' and return a fid if found."""
    if not identifier:
        return None
    ident = identifier.strip()
    by_fid = _nodes()
    if ident in by_fid:
        return ident
    low = ident.lower()
    # Exact fid/email match (case-insensitive)
    for fid in by_fid:
        if fid.lower() == low:
            return fid
    # Exact full-name match
    for fid, n in by_fid.items():
        full = f"{n.get('firstName','')} {n.get('lastName','')}".strip().lower()
        if full == low:
            return fid
    return None


def _display(node: dict) -> dict:
    """Public-facing node shape (drops our private directReportFids list)."""
    return {
        "federationId": node["federationId"],
        "name": f"{node.get('firstName','')} {node.get('lastName','')}".strip(),
        "title": node.get("title", ""),
        "type": node.get("type", ""),
        "numDirectReports": len(node.get("directReportFids") or []),
    }


def _subtree_iter(fid: str) -> Iterator[dict]:
    """Yield every node in the subtree rooted at fid (inclusive)."""
    nodes = _nodes()
    stack = [fid]
    while stack:
        cur = stack.pop()
        n = nodes.get(cur)
        if not n:
            continue
        yield n
        stack.extend(n.get("directReportFids") or [])


# ---------- Public API (used by CLI and MCP) ----------

def stats() -> dict:
    """Summary of the loaded dataset."""
    nodes = _nodes()
    root_fid = _load()["federationId"]
    return {
        "root": _display(nodes[root_fid]),
        "totalPeople": len(nodes),
        "dataPath": str(DATA_PATH),
    }


def lookup(identifier: str) -> dict | None:
    """Get one person by fid/email/name."""
    fid = _fid_for(identifier)
    if not fid:
        return None
    n = _nodes()[fid]
    out = _display(n)
    parent_fid = _parents().get(fid)
    out["managerFid"] = parent_fid
    if parent_fid:
        out["manager"] = _display(_nodes()[parent_fid])
    return out


def direct_reports(identifier: str) -> list[dict] | None:
    """List direct reports of a person."""
    fid = _fid_for(identifier)
    if not fid:
        return None
    nodes = _nodes()
    return [_display(nodes[c]) for c in nodes[fid].get("directReportFids") or []]


def reporting_chain(identifier: str) -> list[dict] | None:
    """Chain from root down to the person (inclusive)."""
    fid = _fid_for(identifier)
    if not fid:
        return None
    chain: list[str] = []
    cur: str | None = fid
    while cur is not None:
        chain.append(cur)
        cur = _parents().get(cur)
    chain.reverse()
    nodes = _nodes()
    return [_display(nodes[f]) for f in chain]


def search(query: str, *, limit: int = 25, field: str = "any") -> list[dict]:
    """Case-insensitive substring / regex search.

    field: "any" | "name" | "title" | "email"
    """
    q = (query or "").strip()
    if not q:
        return []
    try:
        rx = re.compile(q, re.IGNORECASE)
    except re.error:
        rx = re.compile(re.escape(q), re.IGNORECASE)

    def haystack(n: dict) -> str:
        full = f"{n.get('firstName','')} {n.get('lastName','')}".strip()
        if field == "name":
            return full
        if field == "title":
            return n.get("title", "")
        if field == "email":
            return n.get("federationId", "")
        return " | ".join([full, n.get("title", ""), n.get("federationId", "")])

    hits = []
    for n in _nodes().values():
        if rx.search(haystack(n)):
            hits.append(_display(n))
            if len(hits) >= limit:
                break
    return hits


def subtree(identifier: str, *, max_depth: int | None = None) -> dict | None:
    """Return a nested dict of the subtree rooted at `identifier`.

    If max_depth is set, children beyond that depth are replaced with a count
    stub to keep responses compact.
    """
    fid = _fid_for(identifier)
    if not fid:
        return None
    nodes = _nodes()

    def build(f: str, depth: int) -> dict:
        n = nodes[f]
        out = _display(n)
        child_fids = n.get("directReportFids") or []
        if max_depth is not None and depth >= max_depth:
            if child_fids:
                out["truncatedReportCount"] = sum(1 for _ in _subtree_iter(f)) - 1
            out["directReports"] = []
        else:
            out["directReports"] = [build(c, depth + 1) for c in child_fids]
        return out

    return build(fid, 0)


def subtree_stats(identifier: str) -> dict | None:
    """Aggregate stats for a person's subtree: total, direct, max depth."""
    fid = _fid_for(identifier)
    if not fid:
        return None
    nodes = _nodes()

    total = 0
    max_depth = 0

    def walk(f: str, depth: int) -> None:
        nonlocal total, max_depth
        total += 1
        if depth > max_depth:
            max_depth = depth
        for c in nodes[f].get("directReportFids") or []:
            walk(c, depth + 1)

    walk(fid, 0)
    base = _display(nodes[fid])
    base["totalInSubtree"] = total
    base["maxDepthBelow"] = max_depth
    return base
