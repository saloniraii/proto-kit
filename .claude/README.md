# `.claude/` — Claude Code configuration for proto-kit

This directory holds the Claude Code configuration that makes proto-kit self-healing for non-engineer contributors:

| File | What it is | Committed? |
|---|---|---|
| `README.md` | You are here | yes |
| `settings.json` | Team-shared Claude Code settings — registers the SessionStart hook for machine-readiness | yes |
| `settings.local.json` | Your personal settings overrides (approved permissions, personal hooks). Created automatically by Claude Code on first write | **no** (gitignored) |
| `hooks/machine-readiness.sh` | Layer 1 check — runs at session start, writes status to `execute-state.yaml` | yes |
| `execute-state.yaml` | Per-clone journal: machine-readiness cache, bootstrap state, project activity | **no** (gitignored) |

### settings.json vs settings.local.json

Claude Code splits project-scoped settings into two files on purpose:
- **`settings.json`** is team-shared. It's where hooks, shared policies, and configuration that everyone should use live. Edits here land in commits.
- **`settings.local.json`** is per-user-per-clone. When you approve a permission, Claude Code writes it here automatically; it is never written back to `settings.json`. It's gitignored so your local approvals don't end up in anyone else's working tree.

Settings merge across both files (arrays union, scalars "most specific wins"), so a hook registered in `settings.json` still fires even with a personal `settings.local.json` present.

### Per-clone files

`execute-state.yaml` and `settings.local.json` are not shared between contributors: each clone has its own. This keeps one person's checkpoints and local-only flags from polluting anyone else's working tree when they pull.

If you are a contributor troubleshooting the tooling in this repo, the hook script and CLAUDE.md at the repo root are the first places to look. If you are a business user ("work on project X" style), you shouldn't need to touch anything in here.
