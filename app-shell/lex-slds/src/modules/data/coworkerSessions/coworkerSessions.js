/**
 * coworkerSessions — seed fixtures for the sessions drawer (ui-coworker-sessions-
 * drawer). Pure data, no imports, no DOM.
 *
 * DESIGN-ONLY / ROADMAP (see vault 10-sessions-drawer-spec.md): the left-hand
 * session rail is in the 264 Figma but NOT implemented in core-264 (0 code hits
 * for any session/history list; the real SentOS shell is single-conversation).
 * We build it prototype-forward and mark it "Preview".
 *
 * Sessions (user-chosen):
 *  - active: "Onboarding to Salesforce" — the onboarding steel-thread (this is
 *    the conversation the rest of the prototype plays).
 *  - two prior sessions with germane, on-narrative history so opening one reads
 *    as a real past conversation.
 */

const SESSIONS = [
    {
        id: 'sess-onboarding',
        title: 'Onboarding to Salesforce',
        isActive: true,
        // The active session IS the live onboarding flow; no static transcript
        // (the viewport's beat-sequencer drives it).
        transcript: [],
    },
    {
        id: 'sess-qbr',
        title: 'Prep for QBR meeting with Acme, Inc.',
        isActive: false,
        transcript: [
            { role: 'user', text: 'Help me prep for my QBR with Acme, Inc. next week.' },
            {
                role: 'agent',
                text:
                    'Here’s a QBR prep pack for Acme, Inc. I pulled together from your ' +
                    'CRM, calendar, and recent activity:',
            },
            {
                role: 'agent',
                text:
                    '• Open pipeline: 3 opportunities, $420K total — “Acme Platform ' +
                    'Expansion” ($260K) is in Negotiation and slipped 2 weeks.\n' +
                    '• Health: support cases down 40% QoQ; NPS up to 62.\n' +
                    '• Risks: renewal in 90 days; primary champion (VP Ops) changed ' +
                    'roles — no warm contact on the new owner yet.\n' +
                    '• Suggested asks: expansion to the EMEA team, multi-year renewal.',
            },
            {
                role: 'agent',
                text:
                    'Want me to draft the QBR deck outline, or find a warm intro path ' +
                    'to Acme’s new VP of Operations?',
            },
        ],
    },
    {
        id: 'sess-forecast',
        title: 'Research my pipeline forecast, suggest optimizations',
        isActive: false,
        transcript: [
            { role: 'user', text: 'Research my pipeline forecast and suggest optimizations.' },
            {
                role: 'agent',
                text:
                    'I analyzed your open pipeline against the quarter target. Here’s ' +
                    'the forecast picture and where I’d focus:',
            },
            {
                role: 'agent',
                text:
                    '• Commit: $1.2M vs. $1.5M quota — a $300K gap to close.\n' +
                    '• Coverage: 2.4x (healthy), but 38% of pipeline sits in one stage ' +
                    '(Proposal) for 30+ days — stalled.\n' +
                    '• Best-case levers: 4 deals with recent buyer engagement could pull ' +
                    'in; 2 need exec sponsor alignment.',
            },
            {
                role: 'agent',
                text:
                    'Top optimization: re-sequence the 3 stalled Proposal deals with a ' +
                    'mutual close plan — historically that’s converted +18% for you. ' +
                    'Want me to draft the close plans?',
            },
        ],
    },
];

/** Deep copy so callers can't mutate the fixture. */
export function getSessions() {
    return SESSIONS.map((s) => ({ ...s, transcript: s.transcript.map((t) => ({ ...t })) }));
}

/** A single session by id (deep copy), or null. */
export function getSessionById(id) {
    const s = SESSIONS.find((x) => x.id === id);
    return s ? { ...s, transcript: s.transcript.map((t) => ({ ...t })) } : null;
}
