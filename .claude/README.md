# `.claude/` — Claude Code configuration for proto-kit

This directory holds the Claude Code configuration that makes proto-kit self-healing for non-engineer contributors:

| File | What it is | Committed? |
|---|---|---|
| `README.md` | You are here | yes |
| `settings.json` | Registers the SessionStart hook that runs machine-readiness checks | yes |
| `hooks/machine-readiness.sh` | Layer 1 check — runs at session start, writes status to `execute-state.yaml` | yes |
| `execute-state.yaml` | Per-clone journal: machine-readiness cache, bootstrap state, project activity | **no** (gitignored) |

`execute-state.yaml` is machine-optimized YAML that Claude reads and writes. It is not shared between contributors: each clone has its own. This keeps one person's checkpoints and local-only flags from polluting anyone else's working tree when they pull.

If you are a contributor troubleshooting the tooling in this repo, the hook script and CLAUDE.md at the repo root are the first places to look. If you are a business user ("work on project X" style), you shouldn't need to touch anything in here.
