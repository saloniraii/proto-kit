/**
 * coworkerOnboarding — the reframed onboarding narrative content: the intake
 * (beat 1) goal cards, and (added in beat 2) the branching diagnostic script.
 *
 * Grounding:
 * - Content/flow: the mariafernanda-arano "Agentic Onboarding Experience"
 *   reference (vault 11-reference-onboarding-spec) — the prior-aligned approach
 *   we're grounding into Coworker. Copy is faithful to that reference.
 * - Components: the Get-Started-Initiative Figma (vault 12) — goal options render
 *   as the `⚡ Nested card` idiom (ui-coworker-goal-card).
 * - Primitives (vault 13): the intake auto-fires via the Agent Script
 *   `start_agent` + `system.messages.welcome` pattern (shipping); goal selection
 *   drives an agent re-render.
 *
 * PURE DATA. No imports, no DOM.
 */

// The agent's opening turn (beat 1). Coworker-branded (not "Agentforce"):
// the whole point of the port is onboarding INSIDE Coworker.
const INTAKE = {
    // Rendered in the greeting agent card.
    greetingTitle: 'Hey {name}! Welcome to Salesforce! 👋',
    greetingBody:
        "I'm Coworker — I'm here to help you get the most out of Salesforce, at " +
        'whatever pace works for you.',
    greetingPrompt: 'Everyone starts somewhere different. How can I help you get started?',
    composerPlaceholder: "Or just tell me in your own words where you're at — I'll take it from there.",
    // The 3 goal cards (⚡ Nested card). Faithful to the reference's 3 goals,
    // Coworker-worded. iconName uses shipping SLDS utility glyphs.
    goals: [
        {
            goalId: 'setup',
            iconName: 'utility:setup_assistant_guide',
            title: 'Help me set up',
            description:
                "I'm ready to start using Salesforce and I need a fast track to get " +
                'my customer data organized to get up and running.',
        },
        {
            goalId: 'scale',
            iconName: 'utility:trending',
            title: 'Show me around',
            description:
                'I want to learn how to use Salesforce effectively to track deals, ' +
                'organize leads, and set my business up for success.',
        },
        {
            goalId: 'unsure',
            iconName: 'utility:help',
            title: 'Not sure',
            description:
                'Ask me some questions and consult me on what features I should ' +
                'set up first to get the most out of Salesforce.',
        },
    ],
};

/** The intake content (deep copy), with {name} resolved to the given first name. */
export function getIntake(firstName) {
    const name = firstName || 'there';
    return {
        greetingTitle: INTAKE.greetingTitle.replace('{name}', `@${name}`),
        greetingBody: INTAKE.greetingBody,
        greetingPrompt: INTAKE.greetingPrompt,
        composerPlaceholder: INTAKE.composerPlaceholder,
        goals: INTAKE.goals.map((g) => ({ ...g })),
    };
}

// ---------------------------------------------------------------------------
// The structured diagnostic interview (beat 2). Verbatim questions + options
// from the mariafernanda reference (vault 11). A largely-deterministic branching
// state machine: Q2's options are selected by Q1's focus answer — modeling the
// Agent Script `if @variables.focus == X` deterministic branch (vault 13). Each
// answer is captured into a user-context bag; the LLM-backed Coworker would fill
// gaps conversationally (here the options are the deterministic spine).
//
// Question shape: { id, prompt, key (context var it sets), options[] }.
// Option shape: { value, emoji, label, description }.
// Q2 is special: `optionsByFocus` keyed on the Q1 answer value.
// ---------------------------------------------------------------------------

const Q1_FOCUS = {
    id: 'focus',
    key: 'focus',
    prompt: "Let's figure out where Salesforce can help you most. What's the main thing you want to focus on?",
    options: [
        { value: 'sell', emoji: '🤝', label: 'Sell more', description: 'Find leads, manage deals, close more business.' },
        { value: 'support', emoji: '🎧', label: 'Support my customers', description: 'Handle cases, resolve issues, keep customers happy.' },
        { value: 'market', emoji: '📣', label: 'Market to my audience', description: 'Reach people, run campaigns, grow my list.' },
        { value: 'all', emoji: '🔄', label: 'All of the above', description: 'We do more than one of these.' },
    ],
};

const Q2_CHALLENGE = {
    id: 'challenge',
    key: 'biggest_challenge',
    prompt: 'Got it. Now — what feels like the biggest gap for you right now?',
    // Options branch on the Q1 focus answer (deterministic).
    optionsByFocus: {
        sell: [
            { value: 'leads', emoji: '🔍', label: "I don't have enough leads" },
            { value: 'pipeline', emoji: '📊', label: "I can't see my pipeline clearly" },
            { value: 'followup', emoji: '📧', label: "I'm not following up consistently" },
            { value: 'team_align', emoji: '🤝', label: "My team isn't aligned" },
        ],
        support: [
            { value: 'cases_everywhere', emoji: '📥', label: 'Cases are coming in from everywhere' },
            { value: 'repeat_questions', emoji: '📚', label: 'My team keeps answering the same questions' },
            { value: 'deflect_ai', emoji: '🤖', label: 'I need to deflect volume with AI', description: 'Let Coworker handle first response.' },
        ],
        market: [
            { value: 'contact_list', emoji: '👥', label: "I don't have a clean contact list" },
            { value: 'no_emails', emoji: '✉️', label: "I'm not sending emails yet" },
            { value: 'no_metrics', emoji: '📈', label: "I can't tell what's working" },
        ],
        all: [
            { value: 'leads', emoji: '🔍', label: "I don't have enough leads" },
            { value: 'cases_everywhere', emoji: '📥', label: 'Cases are coming in from everywhere' },
            { value: 'no_emails', emoji: '✉️', label: "I'm not sending emails yet" },
            { value: 'team_align', emoji: '🤝', label: "My team isn't aligned" },
        ],
    },
};

const Q3_LEARNING = {
    id: 'learning',
    key: 'learning_style',
    prompt: "Almost there. When you're learning something new, what works best for you?",
    options: [
        { value: 'show', emoji: '📺', label: 'Show me first', description: 'Walk me through it.' },
        { value: 'try', emoji: '🧭', label: 'Let me try it', description: "I'll learn by doing." },
        { value: 'done', emoji: '🚀', label: 'Just get it done', description: 'Set it up for me.' },
        { value: 'both', emoji: '📚', label: 'A bit of both', description: 'Mix of guidance and hands-on.' },
    ],
};

const Q4_DATA = {
    id: 'data',
    key: 'data_ready',
    prompt: "Do you have existing data — leads, contacts, accounts — that you'd want to bring into Salesforce?",
    options: [
        { value: 'ready', emoji: '✅', label: 'Yes — I have a spreadsheet or file ready' },
        { value: 'export', emoji: '🔜', label: "Yes — but I'd need to export it first" },
        { value: 'fresh', emoji: '❌', label: "No — I'm starting fresh" },
        { value: 'unsure', emoji: '🤷', label: 'Not sure what I have' },
    ],
};

const Q5_TEAM = {
    id: 'team',
    key: 'team_size',
    prompt: 'Last one — how many people will be using Salesforce alongside you?',
    options: [
        { value: 'solo', emoji: '👤', label: 'Just me' },
        { value: 'small', emoji: '👥', label: '2–5 people' },
        { value: 'mid', emoji: '🏢', label: '6–20 people' },
        { value: 'large', emoji: '🏛️', label: 'More than 20' },
    ],
};

const DIAGNOSTIC_ORDER = [Q1_FOCUS, Q2_CHALLENGE, Q3_LEARNING, Q4_DATA, Q5_TEAM];
const DIAGNOSTIC_TOTAL = DIAGNOSTIC_ORDER.length;

/**
 * Resolve the question to present at a given zero-based step, given the answers
 * captured so far. Returns a render-ready question { id, key, prompt, stepIndex,
 * stepNumber, total, options[] } or null when the interview is complete.
 * Q2's options are selected deterministically by the Q1 focus answer.
 */
export function getDiagnosticQuestion(stepIndex, answers = {}) {
    if (stepIndex >= DIAGNOSTIC_TOTAL) return null;
    const q = DIAGNOSTIC_ORDER[stepIndex];
    let options = q.options;
    if (q.optionsByFocus) {
        const focus = answers.focus || 'all';
        options = q.optionsByFocus[focus] || q.optionsByFocus.all;
    }
    return {
        id: q.id,
        key: q.key,
        prompt: q.prompt,
        stepIndex,
        stepNumber: stepIndex + 1,
        total: DIAGNOSTIC_TOTAL,
        options: options.map((o, i) => ({
            key: `${q.id}-${o.value}`,
            value: o.value,
            emoji: o.emoji,
            label: o.label,
            description: o.description || '',
            index: i,
        })),
    };
}

export const DIAGNOSTIC_QUESTION_COUNT = DIAGNOSTIC_TOTAL;
