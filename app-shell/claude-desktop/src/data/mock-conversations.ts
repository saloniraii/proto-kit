import type { Conversation, Message } from './types'

function msg(role: 'user' | 'assistant', content: string, at: number): Message {
  return { id: `${role}-${at}-${Math.random().toString(36).slice(2, 8)}`, role, content, createdAt: at }
}

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'onboarding-outline',
    title: 'Headless onboarding flow outline',
    lastUpdated: 'Today',
    starred: true,
    messages: [
      msg('user', 'Draft an outline for a headless onboarding flow — no chrome, just the guided steps.', 1),
      msg(
        'assistant',
        `Here's a lean outline for a headless onboarding flow:

## Structure

1. **Detect intent** — infer the user's goal from context (referrer, plan, or first prompt) before showing anything.
2. **Set expectations** — one line: what this will do and how long it takes.
3. **Guided task** — ask them to do the smallest real thing, not a tour of features.
4. **Confirm value** — surface the result so the win is visible.
5. **Hand off** — offer the next natural step; never dead-end.

## What "headless" gets you

- No modal stack, no dismissible tour — the app itself teaches.
- Steps are progressive: succeed and you move forward, stall and you get help inline.
- Every step is skippable without regret.`,
        2,
      ),
    ],
  },
  {
    id: 'react-hook-loop',
    title: 'Why is this useEffect looping?',
    lastUpdated: 'Yesterday',
    messages: [
      msg('user', 'Why is my useEffect firing every render? Deps look right.', 1),
      msg(
        'assistant',
        `Most common cause: an **object or array literal in the dependency array**. Its reference changes every render, so React thinks the dep changed.

Two quick fixes:

- Move the object/array *out* of the component (if it's static).
- Wrap it in \`useMemo\` (if it depends on props/state).

Or, more often: depend on the *primitive fields* you actually use, not the whole object.`,
        2,
      ),
    ],
  },
  {
    id: 'design-review-notes',
    title: 'Design review notes — sidebar redesign',
    lastUpdated: 'Previous 7 Days',
    messages: [],
  },
  {
    id: 'launch-message-draft',
    title: 'Slack launch message draft',
    lastUpdated: 'Previous 7 Days',
    messages: [],
  },
  {
    id: 'streaming-explainer',
    title: 'How streaming responses work',
    lastUpdated: 'Previous 30 Days',
    messages: [],
  },
  {
    id: 'onboarding-metrics',
    title: 'Onboarding metrics we should track',
    lastUpdated: 'Previous 30 Days',
    messages: [],
  },
]

export const MOCK_PROJECTS = [
  { id: 'proto-kit', name: 'proto-kit' },
  { id: 'loom',      name: 'Loom demo' },
]
