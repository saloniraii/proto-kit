---
name: css-styleguide
description: CSS style guide for this project — CSS modules, design tokens, patterns, and anti-patterns. Use when writing or reviewing CSS, or when unsure which token to use.
user-invocable: true
---

# CSS Style Guide

## Core Principles

1. **CSS Modules** — every component gets a `.module.css` file. Classes are camelCase, locally scoped.
2. **Design tokens** — use `--dt_*` variables for everything. No magic numbers.
3. **Webapp is truth** — when in doubt, check how webapp (`/Users/pushpa2/Workplace/webapp`) handles it.

## CSS Module Pattern

```css
/* component-name.module.css */
.root {
  display: flex;
  gap: var(--dt_static_space-050);
  padding: var(--dt_static_space-075);
  background-color: var(--dt_color-base-pry);
  border-radius: var(--dt_static_radius-base);
}

.title {
  font-size: var(--dt_static_type-size-base);
  font-weight: var(--dt_static_type-weight-bold);
  color: var(--dt_color-content-pry);
}

.root:hover {
  background-color: var(--dt_color-base-pry-hover);
}
```

```tsx
import styles from './component-name.module.css';

export function ComponentName() {
  return (
    <div className={styles.root}>
      <p className={styles.title}>Hello</p>
    </div>
  );
}
```

## Token Reference

Use the `tinyspeck-design-tokens` MCP server to look up tokens. Key categories:

### Spacing (`--dt_static_space-*`)
| Token | Value |
|-------|-------|
| `--dt_static_space-025` | 4px |
| `--dt_static_space-050` | 8px |
| `--dt_static_space-075` | 12px |
| `--dt_static_space-100` | 16px |
| `--dt_static_space-125` | 20px |
| `--dt_static_space-150` | 24px |
| `--dt_static_space-200` | 32px |

### Typography
- Sizes: `--dt_static_type-size-micro` (12px), `caption` (13px), `base` (15px), `subtitle` (18px), `headline` (28px)
- Weights: `base` (400), `semibold` (600), `bold` (700), `black` (900)

### Colors (semantic)
- Backgrounds: `--dt_color-base-pry`, `-sec`, `-ter`
- Text: `--dt_color-content-pry`, `-sec`, `-ter`
- Borders: `--dt_color-otl-pry`, `-sec`, `-ter`
- Interactive: append `-hover` or `-pressed`

### Colors (palette)
- Always wrap in `rgb()`: `rgb(var(--dt_color-plt-aubergine-70))`
- Palettes: gray, aubergine, ocean, jade, flamingo, lagoon, etc.
- Shades: 10–100

### Radius
- `--dt_static_radius-small` (2px)
- `--dt_static_radius-base` (6px)
- `--dt_static_radius-large` (8px)
- `--dt_static_radius-xlarge` (12px)

## Anti-Patterns

| Don't | Do |
|-------|-----|
| `style={{ color: 'red' }}` | `.error { color: var(--dt_color-content-hgl-2); }` |
| `onMouseEnter` for hover | `.button:hover { ... }` in CSS |
| Hardcoded `12px` padding | `padding: var(--dt_static_space-075)` |
| `border-radius: 8px` | `border-radius: var(--dt_static_radius-large)` |
| Relative imports `../../` | `@slack/components/` absolute imports |

## When to use inline styles

Only for:
1. Dynamic CSS variables: `style={{ '--progress': `${percent}%` }}`
2. Animation delays: `style={{ animationDelay: `${index * 100}ms` }}`
3. Per-item computed values (grid cell borders that vary by position)
