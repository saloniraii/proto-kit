# Designer's Guide to Building with Claude Code

This guide covers everything you need to know to use Claude Code effectively in this project. It explains the MCP servers, skills, rules, agents, and conventions so that Claude follows the same design patterns and best practices we've established.

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [MCP Servers & Plugins](#mcp-servers--plugins)
3. [Skills (Slash Commands)](#skills)
4. [Rules (Auto-Enforced)](#rules)
5. [Agents (Sub-Reviewers)](#agents)
6. [Hooks (Automated Guardrails)](#hooks)
7. [Component Architecture](#component-architecture)
8. [Design Tokens Reference](#design-tokens-reference)
9. [CSS Modules Pattern](#css-modules-pattern)
10. [Import Conventions](#import-conventions)
11. [Common Workflows](#common-workflows)

---

## Quick Start

```bash
# 1. Clone and install
git clone <repo-url>
cd slack
npm install

# 2. Start dev server
npm run dev
# Opens at http://localhost:5173

# 3. Open Claude Code in the project
claude

# 4. Install the design-tokens plugin (one-time)
/plugin install design-tokens@slack-claude-code-plugins
```

Once set up, Claude will automatically:
- **MCP plugin** — look up design tokens and icons via the hosted API
- **Rules** — enforce CSS modules, import conventions, and architecture patterns on every edit
- **Skills** — `/figma-to-code`, `/new-component`, `/css-styleguide` available as slash commands
- **Agents** — `design-token-reviewer` and `component-pattern-reviewer` available on demand
- **Hook** — warn you if inline styles accumulate in `.tsx` files

---

## MCP Servers & Plugins

MCP (Model Context Protocol) servers give Claude live access to search and look up design system data. We use both a **plugin** (preferred, hosted) and a local `.mcp.json` fallback.

### Design Tokens Plugin (Recommended)

The `design-tokens@slack-claude-code-plugins` plugin connects to the production-hosted design tokens API with OAuth authentication. It provides token lookup and icon search.

**Installation (one-time):**
```bash
/plugin install design-tokens@slack-claude-code-plugins
```

On first use, you'll be prompted to authenticate via browser. Credentials are cached for subsequent sessions.

**Available tools:**
| Tool | What it does |
|------|--------------|
| `mcp__design-tokens__tokens_search` | Search tokens by category (`colors`, `spacing`, `typography`, `shadows`, `borders`, `radius`) or keyword |
| `mcp__design-tokens__tokens_get` | Get full details for a specific token (value, description, usage) |
| `mcp__design-tokens__tokens_list-categories` | List all available token categories |
| `mcp__design-tokens__icons_search` | Search icons by name, tags, or category |
| `mcp__design-tokens__icons_get` | Get SVG content and metadata for a specific icon |
| `mcp__design-tokens__icons_list-categories` | List all icon categories |

**How Claude uses it:**
- You say: "Make the background the primary hover color"
- Claude queries: `tokens_search("base hover")` → finds `--dt_color-base-pry-hover`
- Claude writes: `background-color: var(--dt_color-base-pry-hover);`

- You say: "Add a pin icon"
- Claude queries: `icons_search("pin")` → finds `pin`, `pin-filled`
- Claude writes: `<SvgIcon name="pin" size="16" />`

### Local MCP Fallback (`.mcp.json`)

The project also has a local `.mcp.json` that runs the MCP servers via `npx`. This works offline but requires network access on first run to download packages.

```json
{
  "mcpServers": {
    "tinyspeck-design-tokens": { "command": "npx", "args": ["@tinyspeck/design-tokens", "mcp"] },
    "tinyspeck-icons": { "command": "npx", "args": ["@tinyspeck/icons", "mcp"] }
  }
}
```

### Setup

The plugin is the preferred method — install it once and it works across all projects. The local `.mcp.json` serves as a fallback if you're offline or the plugin isn't installed.

---

## Skills

Skills are invocable commands that guide Claude through specific workflows. Type them as slash commands in Claude Code.

### `/figma-to-code`

Converts a Figma design into a working React component.

**When to use:** You have a Figma URL and want Claude to build it.

**What it does:**
1. Fetches the design from Figma (screenshot + layout context)
2. Asks you where the component should live and what to name it
3. Analyzes spacing, colors, typography — maps everything to design tokens
4. Generates `component-name.tsx` + `component-name.module.css`
5. Verifies with `tsc` and `vite build`

**Example:**
```
/figma-to-code https://www.figma.com/design/abc123/file?node-id=1:234
```

**Prerequisites:** Figma MCP server must be connected separately (not included in `.mcp.json` — ask eng to set up if needed).

### `/new-component`

Scaffolds a new component with all conventions pre-applied. **This skill orchestrates the full toolchain** — it uses MCP for token lookup, triggers rules on edit, runs both reviewer agents, and verifies the build.

**When to use:** You need to create a new component from scratch.

**What it does:**
1. Asks for component name and description
2. Determines location (`src/components/{name}/` for features, `src/lib/slack-kit/{name}/` for design primitives)
3. **Looks up tokens via MCP** — searches colors, spacing, typography, icons before writing CSS
4. Creates `.tsx` file with TypeScript interface
5. Creates `.module.css` file with verified token values
6. **Rules auto-fire** — `css-modules.md`, `component-imports.md`, `component-architecture.md` enforce patterns
7. **Hook auto-fires** — `check-inline-styles.py` warns if inline styles sneak in
8. **Runs `design-token-reviewer` agent** — catches any hardcoded values
9. **Runs `component-pattern-reviewer` agent** — checks structure, imports, architecture
10. **Verifies build** — `npx tsc --noEmit`

**Example:**
```
/new-component
> Name: notification-badge
> Description: Small count badge that appears on channel names
→ Creates src/components/notification-badge/notification-badge.tsx + .module.css
→ Tokens verified via MCP, reviewed by both agents, build passes
```

### `/css-styleguide`

Opens the full CSS reference — token values, patterns, anti-patterns.

**When to use:** You're unsure which token to use, or want to check best practices.

**Example:**
```
/css-styleguide
> What token should I use for 12px of padding?
```

---

## Rules

Rules auto-apply when Claude edits files matching their glob patterns. You don't invoke them — they fire automatically.

### `css-modules.md`

**Triggers on:** `*.module.css`, `*.tsx` edits

**What it enforces:**
- CSS modules only — no inline `style={{}}` except dynamic CSS vars
- `--dt_*` tokens for all values — no hardcoded colors/spacing/type
- Hover/focus states in CSS — no `onMouseEnter`/`onMouseLeave` hacks
- Flat camelCase class names

### `component-imports.md`

**Triggers on:** `*.tsx`, `*.ts` edits

**What it enforces:**
- `@slack/components/` for cross-component imports
- `@lib/slack-kit/` for kit library imports
- Relative `./` only for CSS modules and same-directory siblings
- Never `../../` across component boundaries

### `component-architecture.md`

**Triggers on:** `src/components/**/*.tsx` edits

**What it enforces:**
- Webapp hierarchy patterns (ViewHeader accepts children, message pane uses absolute positioning)
- Every component gets a co-located `.module.css`
- Props interfaces named `ComponentNameProps`
- Split view as a sibling to main content

---

## Agents

Agents are specialized reviewers Claude can delegate to. They run read-only and report issues.

### `design-token-reviewer`

**What it checks:**
- Hardcoded hex colors (`#fff`, `#1d1c1d`)
- Hardcoded pixel spacing (should be `--dt_static_space-*`)
- Hardcoded font sizes/weights (should be `--dt_static_type-*`)
- Hardcoded border-radius (should be `--dt_static_radius-*`)
- Inline styles that belong in CSS modules

**How to invoke:**
```
Can you run the design-token-reviewer on my changes?
```

### `component-pattern-reviewer`

**What it checks:**
- File structure (`.tsx` + `.module.css` pair)
- Import conventions (`@slack/components/`)
- TypeScript props interfaces
- Architecture alignment with webapp patterns
- No prop drilling beyond 2 levels

**How to invoke:**
```
Can you run the component-pattern-reviewer on the new component?
```

---

## Hooks

Hooks run automatically after Claude edits files. No action needed from you.

### `check-inline-styles.py`

**Triggers:** After any Edit/Write to a `.tsx` file

**What it does:** If the file has more than 3 `style={{` occurrences, it prints a warning suggesting you move styles to a CSS module.

**Why:** Catches inline style accumulation early. A few dynamic inline styles are fine (animation delays, CSS vars), but layout/colors/spacing should always be in the module.

---

## Component Architecture

### Directory Structure

Components are organized by **feature name** (matching webapp), not atomic design hierarchy. No `atoms/`, `molecules/`, or `organisms/`.

```
src/
├── components/              → All feature components (flat by feature name)
│   ├── app-avatar-header/   → Bot/app avatar header block
│   ├── channel-sidebar/     → Sidebar with channel list
│   ├── channel-tab-bar/     → Tab row component
│   ├── channel-view/        → Channel view hierarchy
│   ├── client/              → App shell (orchestrates everything)
│   ├── detail-panel/        → Lead detail side panel
│   ├── message-input/       → The actual input component
│   ├── message-pane/        → Message list container
│   ├── message-pane-input/  → Message composer wrapper
│   ├── prompt-card/         → Individual prompt suggestion card
│   ├── prompt-well/         → Grid of prompt cards
│   ├── slackbot-blocks/     → Rich message blocks (SalesTracker, EmailDraft, etc.)
│   ├── slackbot-conversation-view/ → Slackbot AI conversation
│   ├── skillsbot-conversation-view/ → Skillsbot conversation
│   ├── tab-rail/            → Left navigation rail
│   ├── timeline-divider/    → Date dividers in message list
│   ├── today-view/          → Today tab content
│   ├── top-nav/             → Top navigation bar
│   └── view-header/         → Reusable view header
└── lib/slack-kit/           → Design system primitives (reusable across features)
    ├── svg-icon/
    ├── tag/
    └── ...
```

### Component Hierarchy

```
Client (app shell)
├── TopNav
│   ├── HistoryButtons
│   ├── Search
│   ├── SlackbotAiButton  ← toggles split view
│   └── HelpButton
├── TabRail (left icons)
├── ClientSidebarView
│   └── ChannelListView
│       ├── SidebarHeader
│       ├── PageRows (Skillsbot, Unreads, Threads, Drafts)
│       ├── Sections (Salesforce, Channels, DMs, Apps)
│       └── AddMoreRow (with dropdown menus)
├── MainContent
│   ├── ChannelView → Channel
│   │   ├── ViewHeader (with ChannelTabBar as children)
│   │   ├── ConnectedMessagePane (absolute positioned, scrollable)
│   │   └── MessagePaneInput (floating composer)
│   ├── SlackbotConversationView (when viewing slackbot)
│   ├── SkillsbotConversationView
│   └── TodayView
└── SplitView (secondary panel, right side)
    └── SlackbotConversationView (when toggled from top-nav)
```

### Key Patterns

**ViewHeader accepts children:**
```tsx
<ViewHeader channelName="general" icon="channel">
  <ChannelTabBar />  {/* Renders below header toolbar */}
</ViewHeader>
```
When children are present, the header hides its bottom border (tab bar provides its own).

**Message pane absolute positioning:**
```css
.primaryViewBody { flex: 1; min-height: 0; position: relative; }
.messagePane { position: absolute; inset: 0; overflow: auto; }
```

**Split view as sibling:**
```tsx
<div className={styles.body}>
  <TabRail />
  <ClientSidebarView />
  <div className={styles.mainContent}>{children}</div>
  {isSplitViewOpen && <div className={styles.splitView}>{splitView}</div>}
</div>
```

---

## Design Tokens Reference

All tokens are in `src/styles/design-tokens/global.css` (light + palettes) and `dark.css` (dark overrides).

### Spacing

| Token | Value | Common use |
|-------|-------|-----------|
| `--dt_static_space-0125` | 2px | Micro gaps |
| `--dt_static_space-025` | 4px | Tight padding, icon gaps |
| `--dt_static_space-050` | 8px | Standard gap, small padding |
| `--dt_static_space-075` | 12px | Card padding, section gaps |
| `--dt_static_space-100` | 16px | Large padding, section spacing |
| `--dt_static_space-125` | 20px | Content area padding |
| `--dt_static_space-150` | 24px | Section separation |
| `--dt_static_space-200` | 32px | Large section gaps |

### Typography

**Sizes:**
| Token | Value | Use |
|-------|-------|-----|
| `--dt_static_type-size-micro` | 12px | Timestamps, badges, hints |
| `--dt_static_type-size-caption` | 13px | Button labels, metadata |
| `--dt_static_type-size-base` | 15px | Body text, messages |
| `--dt_static_type-size-subtitle` | 18px | Channel names, section titles |
| `--dt_static_type-size-headline` | 28px | Page headlines |

**Weights:**
| Token | Value | Use |
|-------|-------|-----|
| `--dt_static_type-weight-base` | 400 | Body text |
| `--dt_static_type-weight-semibold` | 600 | Emphasis |
| `--dt_static_type-weight-bold` | 700 | Labels, headings |
| `--dt_static_type-weight-black` | 900 | Channel names, author names |

**Font family:**
```css
font-family: var(--font-family-default);  /* Slack-Lato + fallbacks */
font-family: var(--font-family-monospace); /* Code blocks */
```

### Colors (Semantic)

**Backgrounds:**
| Token | Use |
|-------|-----|
| `--dt_color-base-pry` | Primary background (white) |
| `--dt_color-base-sec` | Secondary background (light gray) |
| `--dt_color-base-ter` | Tertiary background (darker gray) |
| `--dt_color-base-pry-hover` | Hover state for primary bg |
| `--dt_color-base-pry-pressed` | Pressed state for primary bg |

**Text:**
| Token | Use |
|-------|-----|
| `--dt_color-content-pry` | Primary text (darkest) |
| `--dt_color-content-sec` | Secondary text (medium gray) |
| `--dt_color-content-ter` | Tertiary text (lightest) |

**Borders:**
| Token | Use |
|-------|-----|
| `--dt_color-otl-pry` | Primary outline |
| `--dt_color-otl-sec` | Secondary outline |
| `--dt_color-otl-ter` | Tertiary outline (subtlest) |

**Surfaces:**
| Token | Use |
|-------|-----|
| `--dt_color-surf-pry` | Surface primary |
| `--dt_color-surf-hgl-1` | Highlighted surface |

### Colors (Palette)

Palette tokens are unwrapped RGB triplets — always wrap in `rgb()` or `rgba()`:

```css
background-color: rgb(var(--dt_color-plt-aubergine-70));
color: rgba(var(--dt_color-plt-gray-100), 0.7);
```

**Available palettes:** gray, tomato, paprika, tangerine, campfire, honeycomb, sunflower, grass, cilantro, mojito, jade, aquarium, lagoon, ocean, indigo, aubergine, sangria, flamingo, rose, horchata

**Shades:** 10, 20, 30, 40, 50, 60, 70, 80, 90, 100

**Common palette uses in this project:**
| Color | Token | Use |
|-------|-------|-----|
| Aubergine | `--dt_color-plt-aubergine-70` to `-100` | Sidebar, active tab indicator |
| Ocean | `--dt_color-plt-ocean-50` | Status badges (New) |
| Jade | `--dt_color-plt-jade-60` | Success, send button |
| Flamingo | `--dt_color-plt-flamingo-60` | APP badge, account avatars |
| Lagoon | `--dt_color-plt-lagoon-50` | Canvas icons |

### Border Radius

| Token | Value | Use |
|-------|-------|-----|
| `--dt_static_radius-none` | 0 | No rounding |
| `--dt_static_radius-small` | 2px | Subtle rounding |
| `--dt_static_radius-base` | 6px | Standard components |
| `--dt_static_radius-large` | 8px | Cards, avatars |
| `--dt_static_radius-xlarge` | 12px | Large cards, panels |
| `--dt_static_radius-rounded` | 9999px | Pills, circles |

### Shadows

| Token | Use |
|-------|-----|
| `--dt_static_shadow-sm` | Subtle hover elevation |
| `--dt_static_shadow-base` | Cards, panels |
| `--dt_static_shadow-md` | Floating elements |
| `--dt_static_shadow-lg` | Modals |

---

## CSS Modules Pattern

### Basic component

**`notification-badge.module.css`:**
```css
.root {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 var(--dt_static_space-025);
    border-radius: var(--dt_static_radius-rounded);
    background-color: rgb(var(--dt_color-plt-tomato-60));
    color: var(--dt_color-constants-white);
    font-size: var(--dt_static_type-size-micro);
    font-weight: var(--dt_static_type-weight-bold);
}
```

**`notification-badge.tsx`:**
```tsx
import styles from './notification-badge.module.css';

interface NotificationBadgeProps {
    count: number;
}

export function NotificationBadge({ count }: NotificationBadgeProps) {
    return <span className={styles.root}>{count}</span>;
}
```

### Hover/active states (in CSS, not JS)

```css
.button {
    background-color: var(--dt_color-base-pry);
    border: 1px solid var(--dt_color-otl-ter);
    cursor: pointer;
    transition: background-color 0.1s ease;
}

.button:hover {
    background-color: var(--dt_color-base-pry-hover);
    border-color: var(--dt_color-otl-sec);
}

.button:active {
    background-color: var(--dt_color-base-pry-pressed);
}
```

### Conditional classes

```tsx
<div className={`${styles.tab}${isActive ? ` ${styles.tabActive}` : ''}`}>
```

### Dynamic values via CSS variables

The only acceptable use of inline styles:
```tsx
<div className={styles.card} style={{ animationDelay: `${index * 100}ms` }}>
```

---

## Import Conventions

### Always use absolute paths for cross-component imports

```tsx
// ✅ Correct
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { Tag } from '@lib/slack-kit/tag/tag';

// ❌ Wrong
import { ViewHeader } from '../../view-header/view-header';
import { SvgIcon } from '../../../lib/slack-kit/svg-icon/svg-icon';
```

### CSS module imports stay relative

```tsx
// ✅ Always relative for co-located CSS
import styles from './channel-tab-bar.module.css';
```

### Path aliases

| Alias | Resolves to |
|-------|-------------|
| `@slack/components/*` | `./src/components/*` |
| `@lib/slack-kit/*` | `./src/lib/slack-kit/*` |

---

## Common Workflows

### "I have a Figma design to build"

```
/figma-to-code <paste Figma URL>
```

Claude will extract the design, ask where to put it, then generate a component with CSS module and proper tokens.

### "I need a new component"

```
/new-component
```

Claude will: ask for name + description → look up tokens via MCP → create `.tsx` + `.module.css` → run both reviewer agents → verify build. The full pipeline runs automatically.

### "I'm not sure which token to use"

```
/css-styleguide
```

Or just ask Claude directly — it will use the MCP server to look up the correct token:
```
What's the token for 12px of padding?
→ var(--dt_static_space-075)
```

### "Review my changes for design system compliance"

```
Can you run the design-token-reviewer on my recent changes?
Can you run the component-pattern-reviewer on the new component?
```

### "I want to check how webapp does something"

Just ask Claude — it has access to read the webapp codebase at `/Users/pushpa2/Workplace/webapp`:
```
How does webapp handle the channel tab bar hover state?
What's the webapp structure for the view header?
```

### "I changed some styles and want to verify"

```bash
npx tsc --noEmit     # Type-check
npx vite build       # Production build
npm run dev          # Dev server to visually verify
```

---

## Checklist: Before You Commit

- [ ] No inline `style={{}}` (except dynamic CSS vars)
- [ ] All colors use `--dt_color-*` tokens
- [ ] All spacing uses `--dt_static_space-*` tokens
- [ ] All typography uses `--dt_static_type-*` tokens
- [ ] Component has `.tsx` + `.module.css` pair
- [ ] Imports use `@slack/components/` (not relative `../`)
- [ ] Hover/active states in CSS (not JS event handlers)
- [ ] `npx tsc --noEmit` passes
- [ ] Visually checked in browser at `localhost:5173`

---

## Getting Help

- **Token lookup:** Ask Claude or use `/css-styleguide`
- **Icon search:** Ask Claude — it uses the icons MCP server
- **Architecture questions:** Ask Claude to check webapp: "How does webapp do X?"
- **Component patterns:** Reference this guide or ask Claude to run the `component-pattern-reviewer`
