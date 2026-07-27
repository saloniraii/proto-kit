# Block Kit Component Layer

## Status: Implemented

The Block Kit component layer lives in `src/components/block-kit/` and provides composable building blocks for constructing message content in conversation views.

## Components

| Component | File | Purpose |
|-----------|------|---------|
| `BlockKitButton` | `block-kit-button.tsx` | Interactive button with `default`/`primary`/`danger` variants |
| `ActionsBlock` | `actions-block.tsx` | Horizontal button group (replaces QuickReplies + ActionButtons) |
| `DividerBlock` | `divider-block.tsx` | 1px horizontal rule between blocks |
| `RichTextBlock` | `rich-text-block.tsx` | Styled container for message body text (normalizes `p`, `ul`, `code`, etc.) |
| `SectionBlock` | `section-block.tsx` | Text + optional 2-column fields + accessory |
| `HeaderBlock` | `header-block.tsx` | Large bold heading text |
| `ContextBlock` | `context-block.tsx` | Small muted metadata line |
| `CardBlock` | `card-block.tsx` | Bordered card container |
| `TableBlock` | `table-block.tsx` | Generic data table (powers SalesTracker) |
| `EmailBlock` | `email-block.tsx` | Email composition/preview (powers EmailDraft) |
| `DropZoneBlock` | `drop-zone-block.tsx` | File upload drop zone |

## Usage

```tsx
import { RichTextBlock, ActionsBlock, CardBlock, SectionBlock } from '@slack/components/block-kit';
```

Conversation view turn bodies compose blocks instead of using inline styles:

```tsx
body: ({ answers }) => (
  <RichTextBlock>
    <p>Here's what I learned:</p>
    <CardBlock maxWidth="420px">
      <SectionBlock fields={[
        { label: 'Industry', value: answers.industry },
        { label: 'Size', value: answers.size },
      ]} />
    </CardBlock>
  </RichTextBlock>
)
```

## Architecture

- Blocks live in `src/components/block-kit/` (flat layout, barrel-exported via `index.ts`)
- Domain wrappers (SalesTracker, EmailDraft, AccountBrief) stay in `src/components/slackbot-blocks/` and compose block-kit components internally
- Message containers (BotMessage, UserMessage) remain in `slackbot-blocks/` — they are message-level layout, not content blocks
- All blocks use CSS modules + `--dt_*` design tokens exclusively
