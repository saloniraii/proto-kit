# Claude Code Setup

This directory contains Claude Code configuration that auto-loads when you open this project. Most things work out of the box — but the MCP design tokens plugin requires a one-time setup.

## What works automatically (no setup needed)

- **Rules** — enforce CSS modules, import conventions, and component architecture on every edit
- **Skills** — `/new-component`, `/figma-to-code`, `/css-styleguide` slash commands
- **Agents** — `design-token-reviewer` and `component-pattern-reviewer` for on-demand review
- **Hook** — warns if inline styles accumulate in `.tsx` files

## One-time setup: Design Tokens Plugin

The `/new-component` skill (and general token lookups) use the design-tokens MCP plugin to query Slack's design token API. You need to install it once.

### Prerequisites

- Claude Code CLI installed
- Access to Slack's internal GitHub (`slack-github.com`)
- On internal network (or VPN)

### Steps

```bash
# 1. Add the Slack plugin marketplace (if not already added)
/plugin marketplace add git@slack-github.com:slack/slack-claude-code-plugins.git

# 2. Install the design-tokens plugin
/plugin install design-tokens@slack-claude-code-plugins
```

On first use, you'll be prompted to authenticate via browser (OAuth). Credentials are cached for subsequent sessions.

### Verify it works

Ask Claude:
```
What's the correct token for 8px of padding?
```

If the plugin is working, Claude will call `mcp__design-tokens__tokens_search` and return `--dt_static_space-050`. If it just answers from its own knowledge, the plugin isn't connected.

## Fallback: Local MCP (`.mcp.json`)

The project root has a `.mcp.json` that runs token/icon servers locally via `npx`. This requires access to the internal npm registry for `@tinyspeck/design-tokens` and `@tinyspeck/icons` packages. It serves as a fallback if the plugin isn't installed.

## Full documentation

See `DESIGNER_GUIDE.md` in the project root for the complete reference on all tools, tokens, patterns, and workflows.
