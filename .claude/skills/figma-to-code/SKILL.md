---
name: figma-to-code
description: Convert a Figma design into a working component using CSS modules and design tokens. Use when asked to "prototype this figma", "figma to code", "convert figma", or when given a Figma URL to implement.
user-invocable: true
---

# Figma to Code

Converts a Figma design into a working React component with CSS modules and design tokens at the correct location in the codebase.

## Prerequisites

The Figma MCP server must be connected. If Figma MCP tools are not available, ask the user to connect it.

## Instructions

### Step 1: Parse the Figma URL

Extract `fileKey` and `nodeId` from the URL.

### Step 2: Extract the Design

```
mcp__figma__get_screenshot(fileKey, nodeId)
mcp__figma__get_design_context(fileKey, nodeId)
```

### Step 3: Ask Before Writing Code

Ask the user:
- **Target location** — where does this component live? (e.g., `src/components/molecules/`)
- **Component name** — what should it be called?
- **New or existing?** — creating fresh or modifying?

### Step 4: Analyze Layout

Before coding, document:
1. Container structure (cards, sections, dividers)
2. Spacing (map to `--dt_static_space-*` tokens)
3. Colors (map to `--dt_color-*` tokens using the `tinyspeck-design-tokens` MCP)
4. Typography (font sizes, weights → `--dt_static_type-size-*`, `--dt_static_type-weight-*`)
5. Border radius → `--dt_static_radius-*`
6. Icons → look up via `tinyspeck-icons` MCP

### Step 5: Generate Code

Create two files:
1. `component-name.tsx` — React component with TypeScript props interface
2. `component-name.module.css` — All styling via CSS modules + design tokens

**Rules:**
- **No inline styles** except dynamic CSS variables
- **No hardcoded colors/spacing** — always use `--dt_*` tokens
- **Use `@slack/components/`** for all cross-component imports
- **Use `@lib/slack-kit/`** for icon/tag/kit imports
- **Hover/active states in CSS** — no `onMouseEnter`/`onMouseLeave`
- **Hardcode mock data** at the top of the file (this is a prototype)

### Step 6: Verify

```bash
npx tsc --noEmit
npx vite build
```

### Step 7: Tell the User How to Test

```bash
npm run dev
# Open http://localhost:5173/
```
