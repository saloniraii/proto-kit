# Figma Design Token Extraction Guide

## Overview
This document tracks the extraction of design tokens from Slack's Figma libraries into our codebase.

## Source Files

### 1. Foundations - Slack Kit
**URL:** https://www.figma.com/design/hL2w0OnC8bneGgaHblyGpT/%E2%9C%85-Foundations---Slack-Kit

**Key Pages:**
- **Palette** - Color primitives and semantic tokens
- **Light Mode** - Light theme color mappings
- **Dark Mode** - Dark theme (Aubergine default) color mappings
- **High Contrast** - Accessibility variants

**What to Extract:**
- [ ] Color primitives (base palette)
- [ ] Light mode semantic colors
- [ ] Dark mode semantic colors (aubergine theme)
- [ ] High contrast light/dark variants
- [ ] Typography variables (font sizes, weights, line heights)
- [ ] Spacing scale
- [ ] Border radius values
- [ ] Shadow definitions

### 2. Desktop - Slack Kit
**URL:** https://www.figma.com/design/Kstn5T5UMZoHG9KH7WAlGP/%E2%9C%85-Desktop---Slack-Kit

**What to Extract:**
- [ ] Component specifications
- [ ] Component states (hover, active, focus, disabled)
- [ ] Component variants
- [ ] Interaction patterns

### 3. Slack Icons
**URLs:**
- https://pages.slack-github.com/slack/icons/
- https://slack-github.com/slack/icons

**What to Extract:**
- [ ] Icon library integration approach
- [ ] Icon sizing conventions
- [ ] Icon color/state mappings

## Extraction Process

### Method 1: Using Figma Desktop App (Recommended for Variables)
1. Open the Figma file in the desktop app
2. Select the layer/frame containing variables
3. Use Claude's Figma MCP integration with `get_variable_defs` tool
4. Copy values into `src/styles/tokens.css`

### Method 2: Manual Inspection
1. Open the Figma file
2. Navigate to the specific page (e.g., Palette)
3. Use Figma's Inspect panel (right sidebar)
4. Copy color codes, measurements, and specifications
5. Document in `src/styles/tokens.css`

### Method 3: Figma API via Claude
1. Use `get_design_context` for comprehensive design extraction
2. Use `get_screenshot` for visual reference
3. Use `search_design_system` for finding specific tokens

## Token Organization

```
src/styles/tokens.css
├── Primitives (base values)
│   ├── Colors (palette)
│   ├── Spacing
│   ├── Typography
│   ├── Border radius
│   └── Shadows
├── Semantic Tokens (light mode)
│   ├── Content colors
│   ├── Surface colors
│   ├── Border colors
│   └── State colors
├── Semantic Tokens (dark mode)
│   └── (same structure as light)
└── Component Tokens
    └── Component-specific overrides
```

## Status

**Last Updated:** 2026-04-22

### Completed
- [x] Project initialization
- [x] Token file structure created
- [x] Base spacing scale defined
- [x] Base typography scale defined

### In Progress
- [ ] Color palette extraction from Figma Foundations
- [ ] Light/dark mode semantic color mapping
- [ ] Component state colors

### Pending
- [ ] High contrast mode support
- [ ] Platform-specific tokens (iOS, Android, Web)
- [ ] Animation/transition tokens
