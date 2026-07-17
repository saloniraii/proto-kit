---
description: Component architecture patterns — hierarchy, structure, and conventions matching the Slack webapp
globs: "src/components/**/*.tsx"
alwaysApply: false
paths:
  - "src/components/**/*.tsx"
---

# Component Architecture

## Hierarchy (matches webapp)

```
client.tsx                         → Full app shell (top-nav + tab-rail + sidebar + main + split)
├── top-nav/top-nav.tsx            → Navigation bar with search, slackbot button
├── tab-rail/tab-rail.tsx          → Left icon rail (workspace, tabs, user)
├── client-sidebar-view.tsx        → Sidebar panel (channel list)
│   └── channel-sidebar/           → Channel list, sections, rows
├── channel-view/channel-view.tsx  → Main content wrapper
│   └── channel/channel.tsx        → ViewHeader + MessagePane + Input
│       ├── view-header/           → Header with actions, accepts tab bar as children
│       ├── channel-tab-bar/       → Tab row (Messages, Canvas, Pins, etc.)
│       ├── message-pane/          → Scrollable message list
│       └── message-pane-input/    → Composer
└── [split view]                   → Secondary panel (e.g., Slackbot AI)
```

## Directory organization

Components are organized by **feature name**, not atomic design hierarchy. No `atoms/`, `molecules/`, or `organisms/` directories.

| Type | Location | Examples |
|------|----------|----------|
| Design system primitives | `src/lib/slack-kit/{name}/` | svg-icon, tag, avatar |
| Feature components | `src/components/{name}/` | prompt-card, detail-panel, slackbot-blocks |

Every component gets its own directory with:
1. `component-name.tsx` — the React component
2. `component-name.module.css` — co-located styles using CSS modules

```
src/components/view-header/
├── view-header.tsx
└── view-header.module.css
```

## Key patterns

### ViewHeader accepts children
The tab bar renders as a child of ViewHeader. When children are present, the header hides its bottom border (the tab bar provides its own).

### Message pane uses absolute positioning
```css
.primaryViewBody { flex: 1; min-height: 0; position: relative; }
/* Message pane inside: */
.root { position: absolute; inset: 0; overflow: auto; }
```

### Split view
Toggled by the slackbot AI button in top-nav. Renders as a sibling to `.mainContent` inside the client body.

## Props conventions

- Use TypeScript interfaces named `ComponentNameProps`
- Export named components (not default) where possible
- Use `memo()` for list items and expensive renders
- Accept `children?: ReactNode` for composition patterns (like ViewHeader)

## Naming

- Files: kebab-case (`channel-tab-bar.tsx`)
- Components: PascalCase (`ChannelTabBar`)
- CSS classes: camelCase (`primaryViewBody`)
- Props interfaces: `ComponentNameProps`
