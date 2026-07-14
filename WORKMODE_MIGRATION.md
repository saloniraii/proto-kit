# WorkMode Component Migration

## Overview

Migrated WorkMode and Sequences components from `https://git.soma.salesforce.com/ttsai/ase-playground-builder` to support the ASE Work Mode 2 prototype.

**Project Goal:** Explore how WorkMode and Sequences can work together to make Sales JTBD handled seamlessly and quickly, moving users through a burndown list of tasks without missing details.

## Migrated Components

### Location
All components are in: `app-shell/lex-slds/src/modules/workmode/`

### Components List
1. **workModeV8** - Main WorkMode interface with version switching
2. **priorityListV8** - Smart queue with signal-based prioritization
   - Includes propensity scoring (0-100) with urgency bands (hot/warm/neutral)
   - Built-in lead data with conversation history
3. **queueStripV2** - Filtering pills (SLA, Reply, Hot, Last touch)
4. **sequenceCardV6** - Sequence/cadence step visualization
5. **workCard** - Reusable card component
6. **workHeaderV2** - Work mode header

### Demo Page
- Route: `/work-mode`
- Component: `page-work-mode`
- Icon: `utility:work_order`

## Key Adaptations

1. **Naming Convention**
   - Class names: `FigmaXxx` → `WorkModeXxx`
   - HTML tags: `c-figma-xxx` → `workmode-xxx`

2. **Communication Pattern**
   - Removed: Lightning Message Service (`@salesforce/messageChannel`)
   - TODO: Implement custom events for component-to-component communication

3. **Dependencies**
   - Components reference other components not yet migrated
   - See `app-shell/lex-slds/src/modules/workmode/README.md` for full list

## Running the Prototype

```bash
cd app-shell/lex-slds
npm install
npm run dev
```

Navigate to: http://localhost:5173/work-mode

## Next Steps

1. **Test** - Run the dev server and verify components render
2. **Fix Dependencies** - Migrate or stub missing child components
3. **Event System** - Implement custom events for queue filtering and selection
4. **Data** - Add project-specific mock data to `/mock-data`
5. **Styling** - Adjust CSS for lex-slds environment if needed

## Team

- Heather Adams (Owner)
- Eugenia Kang
- Tiffany Tsai

## Source Repository

Original components: https://git.soma.salesforce.com/ttsai/ase-playground-builder
