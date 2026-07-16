# Maestro — Marketing Orchestration Agent Prototype

**Project Maestro** is a Slack-based conversational prototype for Salesforce Marketing Cloud's marketing orchestration agent. It demonstrates an all-in-one agent experience for creating and sending email campaigns through a conversational interface.

## What This Is

A clickable, high-fidelity Slack UI prototype that brings together:
- **Conversational campaign creation** — user initiates with natural language
- **Guided email configuration form** — goal, tone, audience, layout, images
- **Live email preview** — desktop/mobile toggle
- **Approval workflow** — send test, approve & send

Built on the [slack app shell](app-shell/slack/) using React 19 + TypeScript + Vite + Tailwind v4 with Slack's canonical `--dt_*` design tokens.

## Quick Start

```bash
cd app-shell/slack
npm install
npm run dev
```

Then open: http://localhost:5173/maestro.html

## The Experience

### 1. Conversational Entry
User messages Maestro agent with campaign intent:
> "I want to create a summer sale email"

### 2. Email Configuration Form
Maestro presents a structured form with:
- **Goal/Objective** (free-text textarea)
- **Tone** (Professional, Friendly, Urgent, Casual)
- **Audience** (dropdown of mock audience lists with contact counts)
- **Layout** (Single Column, Two Column, Hero Image — visual thumbnails)
- **Images** (optional upload)

### 3. Email Preview
Generated email appears in right panel with:
- Desktop/Mobile preview toggle
- Dynamic content based on selected layout
- Editable via conversational prompts

### 4. Approval Gate
- **Send Test** — preview in inbox before live send
- **Approve & Send** — execute campaign

## File Structure

```
proto-kit/
├── app-shell/slack/
│   ├── maestro.html                           → Entry point
│   ├── src/
│   │   ├── maestro-main.tsx                   → React root for Maestro
│   │   └── components/
│   │       └── maestro-conversation-view/     → Main Maestro component
│   │           ├── maestro-conversation-view.tsx
│   │           └── maestro-conversation-view.module.css
│   └── ...
└── project.yaml                               → Project metadata
```

## Requirements Implemented (MVP / Table Stakes)

✅ **Primary Goal / Objective / Key Message / CTAs** — free-text goal input, agent-generated CTAs  
✅ **Target Audience** — audience list dropdown with contact count preview  
✅ **Human-in-the-Loop Approval Gate** — "Send Test" + "Approve & Send" buttons  
✅ **Campaign Brief & Campaign Creation** — form captures all inputs (mocked CRM integration)  
✅ **Brand Kit Integration** — tone dropdown (mocked brand profile)  
✅ **Send Test Capability** — button present in approval flow  

## Tech Stack

- **React 19** + TypeScript
- **Vite** (dev server + build)
- **Tailwind v4**
- **Slack design tokens** (`--dt_*` CSS variables)
- **CSS Modules** (component-scoped styles)

## Design Tokens

All styling uses Slack's canonical `--dt_*` tokens:
- Colors: `--dt_color-base-pry`, `--dt_color-content-pry`, `--dt_color-plt-aubergine-60`
- Spacing: `--dt_static_space-050` through `-500`
- Typography: `--dt_static_type-size-micro` through `-headline`, `--dt_static_type-weight-*`
- Radius: `--dt_static_radius-small|base|large|xlarge`

See [app-shell/slack/DESIGNER_GUIDE.md](app-shell/slack/DESIGNER_GUIDE.md) for full token reference.

## Building for Production

```bash
npm run build:preview
```

Produces a sub-path-portable bundle in `dist/`. No deployment script included — publishing handled by proto-kit's `publish-preview` workflow when run inside proto-kit.

## Prototype Scope

**This is a clickable prototype with:**
- Scripted conversation flow (non-LLM)
- Mock data (audiences, tones, emails)
- No backend / no persistence
- Single email campaign type only (no SMS/push in POC)

**Not included (out of scope for POC):**
- Real CRM integration
- LLM-powered conversation
- Multi-channel orchestration (SMS, push)
- Performance monitoring / KPI alerts
- Manual/guided path (AI-first only)

## Next Steps

1. User research sessions with prototype
2. Iterate based on feedback
3. Validate with Marketing Cloud stakeholders
4. Spec out CRM integration requirements
5. Plan LLM conversation backend

## Contact

**Owner:** hflamenco@slack-corp.com  
**Project Branch:** `p/maestro`  
**Created:** 2026-07-16
