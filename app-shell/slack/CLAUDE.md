# SlackCRM-HG Project Guide

**Project Type:** High-fidelity Slack UI recreation  
**Status:** Phase 1 Complete (Foundation) - Ready for component development  
**Created:** April 22, 2026

---

## Project Overview

This is a React + TypeScript + Tailwind CSS project that recreates the Slack interface with high fidelity to the official Slack design system. The goal is to build an interactive, multi-state SPA that matches Slack's UI components and behaviors, suitable for demos and testing.

**Key Characteristics:**
- Lightweight (no backend, no datastore - all client-side)
- Design-driven (all components match Figma specifications)
- Collaboration-friendly (PMs, Designers, Engineers can all contribute)
- GitHub Pages ready

---

## Tech Stack

- **Build Tool:** Vite 6
- **Framework:** React 18 with TypeScript
- **Styling:** Tailwind CSS v4 + CSS custom properties
- **Design Tokens:** 312+ tokens extracted from official Slack Figma libraries
- **Dev Server:** http://localhost:5173

---

## Design System

### Design Tokens (`src/styles/design-tokens/`)

Tokens are auto-generated from Slack's canonical `slack/design-tokens` repo (the same source the live Slack web app uses). They are loaded by `src/index.css`:

```css
@import "./styles/design-tokens/global.css";   /* light + palettes + static */
@import "./styles/design-tokens/dark.css";     /* dark mode overrides */
```

Do **not** edit these files by hand — re-generate them from the upstream repo.

**Color System (`--dt_color-*`):**
- **Palettes (RGB triplets):** 19 palettes × 12 shades + hover/pressed
  - `--dt_color-plt-{palette}-{shade}` (e.g. `--dt_color-plt-jade-70`, `--dt_color-plt-ocean-40`)
  - Use as `rgb(var(--dt_color-plt-jade-70))` (palette tokens are unwrapped triplets `r,g,b`)
  - Palettes: `gray`, `tomato`, `paprika`, `tangerine`, `campfire`, `honeycomb`, `sunflower`, `grass`, `cilantro`, `mojito`, `jade`, `aquarium`, `lagoon`, `ocean`, `indigo`, `aubergine`, `sangria`, `flamingo`, `rose`, `horchata`

- **Semantic tokens (light + dark):**
  - Base: `--dt_color-base-pry`, `--dt_color-base-sec`, `--dt_color-base-ter`, `--dt_color-base-modal`
  - Surface: `--dt_color-surf-pry`, `--dt_color-surf-hgl-1`, `--dt_color-surf-imp`
  - Container: `--dt_color-ctr-pry`, `--dt_color-ctr-sec`
  - Content (text): `--dt_color-content-pry`, `--dt_color-content-sec`, `--dt_color-content-hgl-1`
  - Outline (borders): `--dt_color-otl-pry`, `--dt_color-otl-ter`, `--dt_color-otl-hgl-2-sec`
  - Suffix `-hover` / `-pressed` for interactive states (e.g. `--dt_color-base-pry-hover`)

- **Constants:** `--dt_color-constants-white`, `--dt_color-constants-black`

**Typography:**
- Font sizes: `--dt_static_type-size-micro` (12px) → `--dt_static_type-size-headline` (28px)
- Font weights: `--dt_static_type-weight-base` (400), `-semibold` (600), `-bold` (700), `-black` (900)
- Font families: `--font-family-default` (Slack-Lato + fallbacks), `--font-family-monospace`
- Line height ratios: `--dt_static_type-leading-small` (1.25), `--dt_static_type-leading-base` (1.5)

**Layout:**
- Border radius: `--dt_static_radius-none` (0) → `--dt_static_radius-rounded` (9999px). Sizes: `none`, `small` (2), `base` (6), `large` (8), `xlarge` (12)
- Shadows: `--dt_static_shadow-sm`, `--dt_static_shadow-base`, `--dt_static_shadow-md`, `--dt_static_shadow-lg`, `--dt_static_shadow-xl`, `--dt_static_shadow-2xl`, `--dt_static_shadow-inner`, `--dt_static_shadow-a11y`
- Spacing: `--dt_static_space-{n}` where `n` follows Slack's spacing scale (e.g. `--dt_static_space-100` = 16px, `--dt_static_space-200` = 32px). Standard 4px increments are also fine via inline values.

### Using Design Tokens

**DO:**
```tsx
// Use semantic tokens for component styling
style={{
  backgroundColor: 'var(--dt_color-base-pry)',
  color: 'var(--dt_color-content-pry)',
  border: '1px solid var(--dt_color-otl-ter)'
}}

// Palette tokens are unwrapped RGB triplets — wrap in rgb() / rgba()
style={{
  backgroundColor: 'rgb(var(--dt_color-plt-aubergine-80))',
  color: 'rgba(var(--dt_color-plt-gray-100), 0.7)',
}}
```

**DON'T:**
```tsx
// Don't use arbitrary colors or hex values directly in components
style={{ backgroundColor: '#f8f8f8', color: '#1d1c1d' }}

// Don't use the legacy --color-* / --base-* / --content-* names — those tokens are no longer defined
style={{ backgroundColor: 'var(--color-gray-0)' }}
style={{ color: 'var(--content-primary)' }}
```

---

## Component Architecture

### Directory Structure

```
src/components/
├── atoms/          # Basic building blocks (Button, Input, Avatar, Badge)
├── molecules/      # Simple combinations (MessageItem, ChannelListItem)
├── organisms/      # Complex sections (MessageList, ChannelSidebar, ThreadPanel)
└── templates/      # Full layouts (WorkspaceLayout, ChannelLayout)
```

### Component Patterns

**Atomic Components (atoms/):**
- Self-contained, reusable UI elements
- Accept all necessary props for variants and states
- Use TypeScript interfaces for props
- Example: Button with primary/secondary/danger variants + hover/active/disabled states

**Molecules (molecules/):**
- Compose 2-5 atomic components
- Represent meaningful UI patterns
- Example: MessageItem (Avatar + Text + Timestamp + Reactions)

**Organisms (organisms/):**
- Complex, standalone sections
- May contain local state
- Example: ChannelSidebar (Search + ChannelList + DirectMessageList)

**Templates (templates/):**
- Page-level layouts
- Define overall structure
- Example: WorkspaceLayout (Sidebar + Main + Optional Thread Panel)

### Component Guidelines

1. **TypeScript First:** All components must have proper TypeScript interfaces
2. **No Inline Styles (eventually):** Build toward Tailwind utilities or shared component styles
3. **Design Token Usage:** Always use semantic tokens (--base-*, --content-*, --outline-*)
4. **States Matter:** Components must handle hover, active, focus, disabled states
5. **Accessibility:** Use semantic HTML, proper ARIA labels, keyboard navigation
6. **No Backend Calls:** Use mock data from `src/data/*.json` files

---

## Figma Integration

### Source Files

- **Foundations:** https://www.figma.com/design/hL2w0OnC8bneGgaHblyGpT/%E2%9C%85-Foundations---Slack-Kit
  - Color palettes, typography, spacing (already extracted)
  
- **Desktop Components:** https://www.figma.com/design/Kstn5T5UMZoHG9KH7WAlGP/%E2%9C%85-Desktop---Slack-Kit
  - Component specifications, variants, states (TODO: extract)

- **Icons:** https://pages.slack-github.com/slack/icons/
  - Icon library and usage guidelines

### Extracting Components from Figma

When building a new component:
1. Find the component in Desktop Slack Kit Figma file
2. Note all variants (sizes, colors, states)
3. Document interaction states (default, hover, active, focus, disabled)
4. Check for any Code Connect mappings or documentation
5. Build component to match Figma specs exactly

---

## Development Workflow

### Starting Development

```bash
cd ~/projects/claude/slackcrm-hg
npm run dev
# Dev server runs at http://localhost:5173
```

### Creating a New Component

1. **Create component file:**
   ```bash
   # For an atomic component
   touch src/components/atoms/Button.tsx
   ```

2. **Define TypeScript interface:**
   ```tsx
   interface ButtonProps {
     variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
     size?: 'sm' | 'md' | 'lg';
     disabled?: boolean;
     onClick?: () => void;
     children: React.ReactNode;
   }
   ```

3. **Use design tokens:**
   ```tsx
   export function Button({ variant = 'primary', size = 'md', ...props }: ButtonProps) {
     return (
       <button
         style={{
           backgroundColor: variant === 'primary' ? 'var(--base-inverse-primary)' : 'transparent',
           color: variant === 'primary' ? 'var(--content-inverse-primary)' : 'var(--content-primary)',
           padding: size === 'sm' ? '4px 12px' : '8px 16px',
           borderRadius: 'var(--radius-md)',
           fontSize: 'var(--text-base)',
         }}
         {...props}
       />
     );
   }
   ```

4. **Test in App.tsx** (no Storybook - test components in app context)

### Mock Data

Store mock data in `src/data/`:
```
src/data/
├── mockChannels.json      # Channel list data
├── mockMessages.json      # Message thread data
├── mockUsers.json         # User profiles
└── mockWorkspaces.json    # Workspace info
```

---

## Code Conventions

### TypeScript
- Use interfaces for component props
- Avoid `any` - use proper types
- Use const assertions where appropriate
- Export types alongside components

### Styling
- Prefer design tokens over hard-coded values
- Use inline styles with CSS variables (transition to Tailwind later)
- Keep styles co-located with components initially
- No arbitrary magic numbers - use tokens

### Naming
- Components: PascalCase (`Button`, `MessageItem`)
- Files: PascalCase matching component name (`Button.tsx`)
- Props interfaces: ComponentNameProps (`ButtonProps`)
- CSS variables: kebab-case (`--content-primary`)
- Functions: camelCase (`handleClick`)

### Git Commits
- Use descriptive commit messages
- Format: `<type>: <description>`
- Types: feat, fix, docs, style, refactor, test
- Example: `feat: add Button component with all variants`

---

## Testing Strategy

**Current Approach:** Test components visually in the running app
- No formal test framework yet
- Build components in isolation in App.tsx
- Verify all states and variants manually
- Check light/dark mode behavior

**Future:** Consider adding Vitest + React Testing Library when component library is larger

---

## Common Tasks

### Adding a New Color Token
Don't add tokens by hand. The token files in `src/styles/design-tokens/` are auto-generated from Slack's canonical `slack/design-tokens` repo. If you need a token that isn't there, either compose it from existing primitives or open a request upstream.

### Updating Design Tokens
Pull the latest `global.css` / `dark.css` / `breakpoints.css` from Slack's `slack/design-tokens` repo and drop them into `src/styles/design-tokens/`.

### Building a New Page/View
1. Create components needed (atoms → molecules → organisms)
2. Create template layout if needed
3. Add mock data in `src/data/`
4. Update App.tsx or create new route

### Checking Design Fidelity
1. Open Figma Desktop Slack Kit
2. Find matching component
3. Compare pixel-perfect against running app
4. Use browser DevTools to inspect spacing, colors, typography

---

## Important Notes

### What This Project Is NOT
- **Not** a real Slack client (no API integration)
- **Not** a full-featured chat app (no persistence, no real-time)
- **Not** a generic design system (Slack-specific only)

### What This Project IS
- A **design system showcase** - demonstrating Slack's UI components
- A **prototyping tool** - for testing UI flows and interactions
- A **learning resource** - understanding component-driven development
- A **demo platform** - showing high-fidelity UI recreation

---

## Key Resources

**Documentation:**
- README.md - Project overview
- FIGMA_TOKENS.md - Token extraction guide
- WEEK1_STATUS.md - Current progress
- COMPLETION_SUMMARY.md - Phase 1 summary

**External:**
- [Slack Design](https://slack.design/) - Official Slack design resources
- [Figma Foundations Kit](https://www.figma.com/design/hL2w0OnC8bneGgaHblyGpT/%E2%9C%85-Foundations---Slack-Kit)
- [Figma Desktop Kit](https://www.figma.com/design/Kstn5T5UMZoHG9KH7WAlGP/%E2%9C%85-Desktop---Slack-Kit)
- [Slack Icons](https://pages.slack-github.com/slack/icons/)

---

## Next Steps

See `COMPLETION_SUMMARY.md` for current status and next phase planning.

**Immediate priorities:**
1. Extract component specs from Desktop Figma Kit
2. Build Button component with all variants and states
3. Build Input component
4. Build Avatar component
5. Compose first molecule (MessageItem)

---

## Questions?

Check the documentation first:
1. CLAUDE.md (this file) - Project guidelines
2. README.md - Getting started
3. FIGMA_TOKENS.md - Design token details
4. COMPLETION_SUMMARY.md - Current status

For design questions: Refer to Figma files
For token questions: Check `src/styles/design-tokens/global.css` (light + palettes) and `dark.css` (dark mode)
For architecture questions: Review component structure above
