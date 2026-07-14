# Getting Started with ASE Work Mode 2

## Quick Start

1. **Navigate to the lex-slds app shell:**
   ```bash
   cd app-shell/lex-slds
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the dev server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   - Dev server runs at: http://localhost:5173
   - Navigate to: http://localhost:5173/work-mode

## What You'll See

The WorkMode page includes:
- **Queue Strip** - Filter tasks by SLA, Reply status, Hot leads, Last touch
- **Priority List** - Smart queue of leads with signal-based scoring
- **Work Mode Interface** - Main area for working through tasks

## Project Structure

```
proto-kit/
├── app-shell/lex-slds/          # Lightning Experience app shell
│   └── src/
│       ├── modules/
│       │   ├── workmode/        # NEW: WorkMode components
│       │   │   ├── workModeV8/
│       │   │   ├── priorityListV8/
│       │   │   ├── queueStripV2/
│       │   │   ├── sequenceCardV6/
│       │   │   ├── workCard/
│       │   │   └── workHeaderV2/
│       │   └── page/
│       │       └── workMode/    # NEW: Work Mode demo page
│       └── routes.config.js     # MODIFIED: Added /work-mode route
├── project.yaml                 # Project metadata
├── mock-data/                   # Mock data for prototypes
└── configs/                     # Configuration files
```

## Making Changes

1. **Edit components:**
   - Components are in `app-shell/lex-slds/src/modules/workmode/`
   - Each component has `.js`, `.html`, and `.css` files

2. **Hot reload:**
   - Changes automatically refresh in the browser
   - Check browser console for errors

3. **Add routes:**
   - Edit `app-shell/lex-slds/src/routes.config.js`
   - Create new page components in `app-shell/lex-slds/src/modules/page/`

## Common Tasks

### Commit Your Changes
```bash
# Back to proto-kit root
cd /Users/heatheradams/proto-kit

# Check status
git status

# Stage and commit (Claude can help with this)
```

### Start a Revision Branch
Tell Claude: "start a revision called [name]"

### Publish a Preview
Tell Claude: "publish preview"

## Need Help?

- Check `WORKMODE_MIGRATION.md` for technical details
- Check `app-shell/lex-slds/README.md` for lex-slds documentation
- Check `CLAUDE.md` for proto-kit workflows

## Known Issues / TODOs

1. **Missing Components** - Some referenced components not yet migrated:
   - Signal brief panel
   - Propensity visualization
   - Outreach brief
   - Relationship map
   - Conversation thread

2. **Communication** - Need to implement custom events for:
   - Queue filtering
   - Lead selection
   - Stats broadcasting

3. **Styling** - May need CSS adjustments for lex-slds environment
