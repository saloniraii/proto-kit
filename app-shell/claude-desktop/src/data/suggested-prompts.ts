import type { AppMode } from '@claude/components/mode-tabs/mode-tabs'

export interface PromptItem {
  title: string
  prompt: string
}

export interface PromptGroup {
  id: string
  label: string
  items: PromptItem[]
}

export const PROMPT_GROUPS_BY_MODE: Record<AppMode, PromptGroup[]> = {
  chat: [
    {
      id: 'plan-ahead',
      label: 'Plan for what’s ahead',
      items: [
        { title: 'Prep for my next meeting',    prompt: 'Help me prep for my next meeting — pull the agenda, key questions to raise, and one open decision I should push on.' },
        { title: 'Plan my next vacation',        prompt: 'Plan my next vacation — a 5-day trip, quiet and outdoorsy, in September.' },
        { title: 'Prepare for a job interview',  prompt: 'Help me prepare for a job interview: the top five behavioral questions and a compact way to answer each.' },
      ],
    },
  ],
  cowork: [
    {
      id: 'plan-ahead',
      label: 'Plan for what’s ahead',
      items: [
        { title: 'Prep for my next meeting',    prompt: 'Prep me for my next meeting: agenda, prior context, and the decision I need to walk out with.' },
        { title: 'Plan my next vacation',        prompt: 'Plan my next vacation — 5 days, quiet and outdoorsy, September.' },
        { title: 'Prepare for a job interview',  prompt: 'Prepare me for a job interview at a senior design role — five behavioral questions and one crisp answer each.' },
      ],
    },
  ],
  code: [
    {
      id: 'kickstart',
      label: 'Kickstart a project',
      items: [
        { title: 'Scaffold a Vite + React + TS app',   prompt: 'Scaffold a Vite + React + TypeScript app with Tailwind v4 and CSS modules; feature-based components; no Storybook.' },
        { title: 'Set up a REST client with retries',   prompt: 'Set up a REST client in TypeScript with retries, request/response types, and a clean error surface.' },
        { title: 'Write a smoke test for the app',      prompt: 'Write a smoke test that boots the app and verifies the main route renders.' },
      ],
    },
  ],
}
