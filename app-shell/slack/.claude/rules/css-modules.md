---
description: CSS modules and design token enforcement — no inline styles, use --dt_* tokens
globs: "**/*.module.css,**/*.tsx"
alwaysApply: false
paths:
  - "**/*.module.css"
  - "**/*.tsx"
---

# CSS Modules & Design Tokens

## Core Rules

- **CSS Modules only** — every component gets a co-located `.module.css` file. No inline `style={{}}` except for truly dynamic values passed as CSS variables.
- **Design tokens only** — use `--dt_*` CSS variables for all colors, spacing, typography, radius, and shadows. No hardcoded hex, px values, or magic numbers.
- **No `onMouseEnter`/`onMouseLeave` for hover states** — use CSS `:hover` in the module file.
- **Flat class names** — no nesting, no BEM concatenation. Each class is a simple camelCase name.

## Acceptable inline styles

Only use inline `style={{}}` for:
- CSS custom property values: `style={{ '--lines': count }}`
- Truly dynamic values computed at runtime (e.g., `animationDelay`)
- Per-cell table borders that vary by position

## Token categories

| Category | Token prefix | Example |
|----------|-------------|---------|
| Colors (semantic) | `--dt_color-` | `var(--dt_color-content-pry)` |
| Colors (palette) | `--dt_color-plt-` | `rgb(var(--dt_color-plt-aubergine-70))` |
| Spacing | `--dt_static_space-` | `var(--dt_static_space-100)` |
| Typography size | `--dt_static_type-size-` | `var(--dt_static_type-size-base)` |
| Typography weight | `--dt_static_type-weight-` | `var(--dt_static_type-weight-bold)` |
| Border radius | `--dt_static_radius-` | `var(--dt_static_radius-large)` |
| Shadows | `--dt_static_shadow-` | `var(--dt_static_shadow-base)` |

## Use the MCP server

Before guessing a token value, use the `tinyspeck-design-tokens` MCP server:
- `tokens_search` — search by category or keyword
- `tokens_get` — get details for a specific token
- `icons_search` / `icons_get` — find icons by name or category

## Bad → Good examples

```css
/* Bad */
.button { color: #1d1c1d; padding: 8px 16px; border-radius: 6px; }

/* Good */
.button { color: var(--dt_color-content-pry); padding: var(--dt_static_space-050) var(--dt_static_space-100); border-radius: var(--dt_static_radius-base); }
```

```tsx
/* Bad — inline styles */
<div style={{ backgroundColor: 'var(--dt_color-base-pry)', padding: '12px' }}>

/* Good — CSS module */
<div className={styles.card}>
```
