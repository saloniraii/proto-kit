#!/usr/bin/env python3
"""orgchart — CLI for querying Kat Holmes' subtree.

Usage:
  ./orgchart.py stats
  ./orgchart.py lookup "Alice Example"
  ./orgchart.py lookup aexample@salesforce.com
  ./orgchart.py reports kholmes@salesforce.com
  ./orgchart.py chain aexample@salesforce.com
  ./orgchart.py search "design systems"
  ./orgchart.py subtree kholmes@salesforce.com --depth 2
  ./orgchart.py subtree-stats aexample@salesforce.com

All commands print JSON to stdout. Exit 0 on success, 2 if not found.
"""
from __future__ import annotations

import argparse
import json
import sys

import orgchart_lib as L


def _print(obj) -> None:
    json.dump(obj, sys.stdout, indent=2)
    sys.stdout.write("\n")


def main() -> int:
    p = argparse.ArgumentParser(prog="orgchart", description=__doc__)
    sub = p.add_subparsers(dest="cmd", required=True)

    sub.add_parser("stats", help="Dataset summary")

    sp = sub.add_parser("lookup", help="Look up one person")
    sp.add_argument("who", help="federationId, email, or 'First Last'")

    sp = sub.add_parser("reports", help="List direct reports")
    sp.add_argument("who")

    sp = sub.add_parser("chain", help="Reporting chain from root")
    sp.add_argument("who")

    sp = sub.add_parser("search", help="Substring/regex search")
    sp.add_argument("query")
    sp.add_argument("--limit", type=int, default=25)
    sp.add_argument("--field", choices=["any", "name", "title", "email"], default="any")

    sp = sub.add_parser("subtree", help="Nested subtree dump")
    sp.add_argument("who")
    sp.add_argument("--depth", type=int, default=None,
                    help="Truncate below this depth (root = 0)")

    sp = sub.add_parser("subtree-stats", help="Counts for a subtree")
    sp.add_argument("who")

    args = p.parse_args()

    if args.cmd == "stats":
        _print(L.stats())
        return 0

    if args.cmd == "lookup":
        r = L.lookup(args.who)
    elif args.cmd == "reports":
        r = L.direct_reports(args.who)
    elif args.cmd == "chain":
        r = L.reporting_chain(args.who)
    elif args.cmd == "search":
        r = L.search(args.query, limit=args.limit, field=args.field)
    elif args.cmd == "subtree":
        r = L.subtree(args.who, max_depth=args.depth)
    elif args.cmd == "subtree-stats":
        r = L.subtree_stats(args.who)
    else:
        p.error(f"unknown command: {args.cmd}")
        return 2

    if r is None:
        print(json.dumps({"error": "not found", "query": args.who}), file=sys.stderr)
        return 2
    _print(r)
    return 0


if __name__ == "__main__":
    sys.exit(main())
