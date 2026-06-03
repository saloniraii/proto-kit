# SlackCRM-HG

A high-fidelity recreation of the Slack UI using React, TypeScript, and Tailwind CSS.

## Overview

This project recreates the Slack interface with particular attention to components as they appear in Figma, including proper types, states, and interactive behaviors.

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and optimized builds
- **Tailwind CSS v4** for styling
- **Design Tokens** extracted from official Slack Figma libraries

## Figma References

- [Foundations - Slack Kit](https://www.figma.com/design/hL2w0OnC8bneGgaHblyGpT/%E2%9C%85-Foundations---Slack-Kit) - Colors, typography, spacing
- [Desktop - Slack Kit](https://www.figma.com/design/Kstn5T5UMZoHG9KH7WAlGP/%E2%9C%85-Desktop---Slack-Kit) - UI components
- [Slack Icons](https://pages.slack-github.com/slack/icons/) - Icon library

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Project Goals

- ✅ High-fidelity UI matching Slack's design system
- ✅ Fully interactive multi-state SPA
- ✅ Lightweight (no backend/datastore)
- ✅ Collaboration-friendly for PMs, Designers, and Engineers
- ✅ GitHub Pages hosting ready

## Development Status

**Phase 1: Foundation (Week 1)** - 90% Complete
- [x] Initialize Vite + React + TypeScript + Tailwind
- [x] Extract design tokens from Figma (312 color tokens + typography, spacing, etc.)
- [x] Set up component structure (atoms/molecules/organisms/templates)
- [ ] Test and verify tokens in UI

## Design System

This project uses **312 design tokens** extracted from Slack's official Figma libraries:

- **9 color palettes** (12 shades each): Gray, Jade, Rose, Paprika, Ocean, Lagoon, Flamingo, Sunflower, Aubergine
- **Semantic tokens** for light and dark modes (Aubergine theme)
- **Typography scale**: 6 font sizes (12px - 28px)
- **Spacing**: Standard 4px increment scale
- **Border radius**: 6 variants
- **Shadows**: 3 elevation levels

All tokens are defined as CSS custom properties in `src/styles/design-tokens/global.css` (light + palettes) and `dark.css` (dark mode). Both files are auto-generated from Slack's canonical `slack/design-tokens` repo — do not edit by hand.
