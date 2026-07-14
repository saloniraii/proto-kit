# WorkMode Components

Components migrated from `ttsai/ase-playground-builder` for the ASE Work Mode 2 prototype exploring how WorkMode and Sequences work together.

## Migrated Components

### Core Components
- **workModeV8** (`workModeV8/`) - Latest WorkMode implementation with multi-version support
- **priorityListV8** (`priorityListV8/`) - Signal-based smart queue with propensity scoring
- **queueStripV2** (`queueStripV2/`) - Queue filtering strip (SLA, Reply, Hot, Last touch filters)
- **sequenceCardV6** (`sequenceCardV6/`) - Sequence/cadence card component

### Supporting Components  
- **workCard** (`workCard/`) - Base card component
- **workHeaderV2** (`workHeaderV2/`) - Work mode header component

## Component Adaptations

The components were adapted from Salesforce DX LWC format to lex-slds format:

1. **Class names** - Updated from `FigmaXxx` to proper component names (e.g. `FigmaWorkModeV8` → `WorkModeV8`)
2. **Lightning Message Service** - Replaced with custom events for component communication
3. **Component references** - Updated HTML template references from `c-figma-xxx` to `workmode-xxx`

## Missing Dependencies

The following referenced components were not migrated yet and may need to be added or stubbed:

- `figmaSignalBriefV7` / `figmaSignalBriefV8` - Signal brief panel
- `figmaPropensityToActV2` - Propensity scoring visualization
- `figmaOutreachBriefV3` - Outreach brief component
- `figmaRelationshipMapV2` - Account relationship visualization
- `figmaConversationThreadV2` - Conversation history display

## Usage

The WorkMode page can be accessed at `/work-mode` in the lex-slds app shell.

## Next Steps

1. Test the components in the running app
2. Migrate additional supporting components as needed
3. Implement custom event handlers for component communication
4. Add mock data specific to this prototype
5. Style adjustments for lex-slds environment
