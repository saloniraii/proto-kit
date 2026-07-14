/**
 * Deterministic canned responses for the mock chat.
 * `respondTo` picks a canned reply by matching keywords in the user's message;
 * ties break by first match. If nothing matches, returns the DEFAULT response.
 */

interface Reply {
  match: (text: string) => boolean
  text: string
}

const REPLIES: Reply[] = [
  {
    match: (t) => /^\/summarize/i.test(t),
    text:
`Here's a summary of what we've discussed:

- You asked about the current thread.
- I highlighted the main points.
- We agreed on the next step.

Want me to turn this into a shareable note?`,
  },
  {
    match: (t) => /^\/plan/i.test(t),
    text:
`Here's a first-cut plan:

1. **Clarify the goal** — write one sentence describing what "done" looks like.
2. **List the constraints** — time, people, budget, tech.
3. **Pick the smallest first step** — something you can finish today.
4. **Set a check-in** — pick a moment to reassess.

Which step do you want to expand?`,
  },
  {
    match: (t) => /\b(useeffect|hook|react)\b/i.test(t),
    text:
`Most \`useEffect\` infinite-loop bugs come from **unstable references in the dependency array**.

The classic pattern:

\`\`\`tsx
useEffect(() => {
  fetchData(config)
}, [config]) // config is a new object every render
\`\`\`

Two fixes:

- Depend on the primitive fields you actually read: \`[config.id, config.limit]\`.
- Wrap \`config\` in \`useMemo\` so its reference is stable across renders.

If \`config\` never changes, hoist it out of the component entirely.`,
  },
  {
    match: (t) => /\b(stream|streaming|sse)\b/i.test(t),
    text:
`Streaming responses work by opening a **long-lived HTTP connection** — usually Server-Sent Events (SSE) — and pushing tokens as they're generated instead of waiting for the full response.

Concretely:

1. The client sends the request and keeps the connection open.
2. The server generates tokens and writes each one to the response stream.
3. The client parses events (\`data: {...}\\n\\n\`) and appends text to the UI as they arrive.

The main advantage is **perceived latency** — the user starts reading in ~200ms instead of waiting several seconds for the whole answer.`,
  },
  {
    match: (t) => /\b(brainstorm|ideas?|hooks?)\b/i.test(t),
    text:
`Here are five distinct opening hooks:

1. **Dramatic** — Start on a black screen with a single line: *"Most designers quit in the first 90 days."*
2. **Funny** — Cold open on someone frantically Ctrl+Z'ing while a Slack notification pings offscreen.
3. **Data-driven** — Open with the number "78%" filling the screen, then reveal it's the drop-off rate at step three of onboarding.
4. **Personal** — A designer talking straight to camera about the exact moment they felt lost on day one.
5. **Visual** — A time-lapse of an empty Figma file filling with real work over 30 days.

Want me to expand any of these into a script?`,
  },
  {
    match: (t) => /\b(draft|write|message|update)\b/i.test(t),
    text:
`Here's a first draft:

> **Heads up:** The launch is slipping by one week. During QA we hit a regression in the sync flow that we'd rather fix now than patch later. Impact: the announcement moves to next Thursday. Next step: I'll confirm the new date by EOD Wednesday.

Want it tighter, warmer, or more formal?`,
  },
  {
    match: (t) => /\b(headless|onboarding)\b/i.test(t),
    text:
`A **headless onboarding flow** teaches by doing the real work — no modal tour on top of the app.

The pattern:

- **No chrome.** Steps are inline; the UI itself teaches.
- **One real task per step.** Not a checklist of features.
- **Skippable and resumable.** The user is in charge.
- **Ends on value.** The last step surfaces the thing they came for.

Want an outline you can adapt for a specific product?`,
  },
  {
    match: (t) => /\b(hello|hi|hey)\b/i.test(t),
    text: `Hi! What are you working on?`,
  },
]

const DEFAULT =
`This is a prototype of the Claude desktop UI — the responses you're seeing are **scripted, not generated**. That keeps demos deterministic and repeatable.

Try one of the suggested prompts on the welcome screen, or ask about:

- React \`useEffect\` behavior
- how streaming responses work
- drafting a Slack message
- headless onboarding patterns
- brainstorming video hooks`

export function respondTo(userMessage: string): string {
  for (const r of REPLIES) if (r.match(userMessage)) return r.text
  return DEFAULT
}
