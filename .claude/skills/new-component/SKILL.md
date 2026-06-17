---
name: new-component
description: Scaffold a new React component with CSS module and proper project conventions. Use when asked to "create a component", "new component", "scaffold component", or "add a component".
user-invocable: true
---

# New Component

Scaffolds a new React component following project conventions: TypeScript interface, CSS module, design tokens, absolute imports. Uses MCP tools to ensure correct token values.

## Instructions

### Step 1: Gather Info

Ask the user:
- **Component name** (kebab-case, e.g., "notification-badge")
- **Brief description** of what it renders (visual appearance, behavior, states)

### Step 2: Determine Location

| Type | Directory | Examples |
|------|-----------|----------|
| Design system primitive (reusable across many features) | `src/lib/slack-kit/{name}/` | svg-icon, tag, avatar |
| Feature component (everything else) | `src/components/{name}/` | prompt-card, slackbot-blocks, detail-panel |

If unsure, default to `src/components/{name}/`. Only use `src/lib/slack-kit/` for truly generic primitives that multiple features import.

### Step 3: Look Up Tokens and Icons

Before writing any CSS, use the design-tokens MCP tools to find the correct tokens:

1. **Colors**: Call `mcp__design-tokens__tokens_search` with category "colors" and relevant keywords (e.g., "hover", "border", "background") to find the right semantic color tokens.
2. **Spacing**: Call `mcp__design-tokens__tokens_search` with category "spacing" to confirm spacing token values for padding/margin/gap.
3. **Typography**: If the component has text, call `mcp__design-tokens__tokens_search` with category "typography" to find correct font-size/weight tokens.
4. **Icons**: If the component needs icons, call `mcp__design-tokens__icons_search` with a descriptive keyword to find the right icon name and size.

Do NOT guess token values. Always verify via MCP before writing CSS.

### Step 4: Create Files

Create a directory named after the component, containing both files:

**`{name}/{name}.tsx`:**
```tsx
import styles from './{name}.module.css';

interface ComponentNameProps {
  // props here
}

export function ComponentName({ ...props }: ComponentNameProps) {
  return (
    <div className={styles.root}>
      {/* content */}
    </div>
  );
}
```

**`{name}/{name}.module.css`:**
```css
.root {
  display: flex;
  padding: var(--dt_static_space-050);
  color: var(--dt_color-content-pry);
  border-radius: var(--dt_static_radius-base);
}

.root:hover {
  background-color: var(--dt_color-base-pry-hover);
}
```

### Step 5: Conventions Checklist

- [ ] TypeScript interface for props (`ComponentNameProps`)
- [ ] CSS module with design tokens only (no hardcoded values)
- [ ] Hover/focus/active states in CSS (not JS event handlers)
- [ ] `@slack/components/{name}/{name}` imports for cross-component references
- [ ] `@lib/slack-kit/{name}/{name}` imports for kit library
- [ ] No inline styles except dynamic CSS vars
- [ ] All icon names verified via `mcp__design-tokens__icons_search`
- [ ] All token values verified via `mcp__design-tokens__tokens_search`

### Step 6: Review

After creating files, run **both** reviewer agents on the new component:

1. **`design-token-reviewer`** — catches hardcoded colors, spacing, typography, radius values that should use `--dt_*` tokens
2. **`component-pattern-reviewer`** — checks file structure (`.tsx` + `.module.css` pair), import conventions (`@slack/components/`), TypeScript props interface, architecture alignment, and composition patterns

Fix any issues they flag before proceeding.

### Step 7: Verify Build

```bash
npx tsc --noEmit
```

If type errors occur, fix them before reporting completion.

## Tool Integration Summary

This skill orchestrates the full toolchain:

| Phase | Tool | Purpose |
|-------|------|---------|
| Step 3 | MCP `mcp__design-tokens__tokens_search` | Look up correct token values |
| Step 3 | MCP `mcp__design-tokens__icons_search` | Find icon names and sizes |
| Step 4 | Rules (auto) | `css-modules.md`, `component-imports.md`, `component-architecture.md` enforce patterns on edit |
| Step 4 | Hook (auto) | `check-inline-styles.py` warns if >3 inline styles |
| Step 6 | Agent `design-token-reviewer` | Post-creation audit for hardcoded values |
| Step 6 | Agent `component-pattern-reviewer` | Post-creation audit for structure/imports/architecture |
| Step 7 | TypeScript compiler | Final type-safety check |
