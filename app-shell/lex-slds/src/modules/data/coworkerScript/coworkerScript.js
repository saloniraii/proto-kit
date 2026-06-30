/**
 * Coworker scripted conversation — the ordered conversation "beats" and the
 * VERBATIM copy strings (retargeted from the prior prototype to EAC+ECI), plus
 * the timing constants that give the conversation its rhythm.
 *
 * Grounding:
 * - Beat sequence follows 03-design-and-build-spec §3 (single-well,
 *   screen-by-screen): open → intent→graph traversal (planning beat + pinned
 *   plan) → step 1 EAC (skill-directive → tool → payoff) → step 2 ECI → wrap.
 * - Copy strings are reused VERBATIM from prior-prototype-behavior.md §10 where
 *   they transfer, retargeted to EAC/ECI where content differs. Each reused
 *   string is annotated with its §10 source.
 * - TIMING constants are the prior proto's "thinking rhythm" (prior §6.2):
 *   intent thinking ~2000–2500ms, staggered card reveals ~800–1100ms, typing
 *   dots 0/150/300ms, landing→chat 750ms (03 §4 landing transition).
 * - Message `type` vocabulary maps to the SentOS / Coworker render surfaces
 *   (codesearch-coworker-264.md §7 MUST-REPRODUCE): text bubble, cards
 *   (quick-reply menu), plan (pinned plan card), step (polymorphic step card),
 *   thinking (thinkingSteps accordion), tool (toolMessage chip), payoff
 *   (inline result card).
 *
 * PURE DATA. Message `stepId`s reference `data/plays` step ids; the engine
 * drives which beats render. No imports, no DOM.
 */

// ---------------------------------------------------------------------------
// Timing constants — the conversation rhythm (prior-prototype §6.2 + 03 §4).
// Exported as a frozen object so the viewport reads one source of truth.
// ---------------------------------------------------------------------------
const TIMING = {
    THINKING_MS: 2200, // intent-classification "thinking" before reply (§6.2: 2000–2500)
    REVEAL_STAGGER_MS: 900, // staggered card reveals after a reply (§6.2: 800–1100)
    TYPING_DOT_DELAYS: [0, 150, 300], // 3 bouncing typing dots (§6.2 / §6.1)
    LANDING_TRANSITION_MS: 750, // landing hero → chat blur/scale (03 §4; codesearch §2a)
    COMPOSER_ANIMATE_IN_MS: 400, // composer translateY(100%)→0 (codesearch §2c)
    USER_ECHO_DELAY_MS: 300, // freeze pills + echo as user message (§6.2: +300)
    REPLY_DELAY_MS: 2500, // agent reply after thinking (§6.2)
    SKILL_TIER_MS: 1100, // per simulated skill tier (listAiAgentSkills, etc.)
    PAYOFF_REVEAL_MS: 750, // payoff card fade-in-up after step success
    AUTOSCROLL_DEBOUNCE_MS: 50, // scrollToBottom debounce (§6.2)
    WALKTHROUGH_TICK_BASE_MS: 1500, // cascading checkmark base (§6.2)
    WALKTHROUGH_TICK_STEP_MS: 1200, // + index * this (§6.2)
    FADE_IN_UP_MS: 500, // reveal animation (§9: 0.5s translateY 12px→0)
};

// ---------------------------------------------------------------------------
// Reusable verbatim copy (prior-prototype §10), retargeted to EAC/ECI.
// Kept as a named map so the engine/beats and the UI quote one source.
// ---------------------------------------------------------------------------
const COPY = {
    // Opening greeting (uses @Carmen Vega token). The agent self-identifies as
    // Coworker (the agent product), not "Agentforce" (the platform).
    greeting:
        "Hey @Carmen Vega! I'm Coworker — I'm here to help you get the most " +
        'out of Salesforce, at whatever pace works for you.',
    // Verbatim §10. The persona-aware opening leads with a recommendation, so
    // this is the bridge into the suggested chip rather than a blank ask.
    greetingFollow: 'Everyone starts somewhere different. How can I help you get started?',
    // Persona-seeded lead-in (03 §3.1 "leads with the highest-value next step").
    proactiveLead:
        'Since you just started a sales trial and nothing’s connected yet, ' +
        'here’s the highest-value first move I’d suggest:',
    // Free-text footer — verbatim §10.
    freeTextFooter:
        "Or just tell me in your own words where you're at — I'll take it from there.",
    freeTextReassure: 'No wrong answer — and you can always change direction.',
    // Planning-beat thinking label (03 §3.2 "Looking at your org…").
    planningThinking:
        'Looking at your org… you’re in a Starter trial, sales-focused, and ' +
        'nothing’s connected yet.',
    // Plan composition confirm — verbatim §10 ("Setup customization confirm"),
    // retargeted: the prior proto's generic "foundational steps … customer data"
    // becomes EAC/ECI activation.
    planComposed:
        "Awesome! I've customized your setup journey — two quick steps to get " +
        'your sales activity flowing automatically.',
    // Step 1 (EAC) intro — adapted from §5.1 EmailConversation framing.
    eacIntro:
        'Let’s start by turning on Activity Capture — this is what lets ' +
        'Salesforce log your emails and meetings for you. Which would you like ' +
        'to connect?',
    // Step 1 success — verbatim §10 ("Email step") retargeted to EAC.
    eacSuccess:
        'Fantastic! You’ve just turned on Activity Capture — your emails, ' +
        'calendar, and meetings now sync with Salesforce automatically!',
    // Step 2 (ECI) intro — 03 §3.4 "Now let's get insights from your calls."
    eciIntro: 'Now let’s get insights from your calls.',
    // Step 2 success.
    eciSuccess:
        'Done! Conversation Insights is on — your recorded calls will be ' +
        'transcribed and summarized for you.',
    // "for real, not a sandbox" — verbatim §10 ("Step completions").
    forReal:
        'Amazing! You just did that for real — not in a sandbox, not a demo. ' +
        'Those changes are in your org.',
    // Completion summary (03 §3.5 "Both are live — not a sandbox, in your org 🎉").
    completion: 'Both are live — not a sandbox, in your org. 🎉',
    // Gossip write-back (03 §3.5 persona write-back).
    gossipWriteback: "I'll remember you've activated EAC + ECI — so the next time " +
        'you (or another assistant) pick up, we start from here.',
    // CTAs — verbatim §10 ("Plan CTAs").
    ctaPlanGo: "This works — let's go",
    ctaPlanAdjust: 'I want to adjust this plan',
    // Loading label — verbatim §10 ("Setup rail loading").
    customizing: 'Customizing your setup…',
};

// ---------------------------------------------------------------------------
// Beats — the ordered conversation script. `phase` groups beats into the §3
// screens. Each message is a render-ready model:
//   { id, role:'agent'|'user', type, content, delayMs, stepId?, ...extras }
// type ∈ text | cards | plan | step | thinking | tool | payoff
// The engine emits step/thinking/tool/payoff beats dynamically as the play
// advances; the static beats below are the scripted framing around them.
// ---------------------------------------------------------------------------
const BEATS = [
    // --- phase: open (landing → chat) -------------------------------------
    {
        id: 'b-greeting',
        phase: 'open',
        role: 'agent',
        type: 'text',
        content: COPY.greeting,
        delayMs: TIMING.THINKING_MS,
    },
    {
        id: 'b-greeting-follow',
        phase: 'open',
        role: 'agent',
        type: 'text',
        content: COPY.greetingFollow,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        id: 'b-proactive-lead',
        phase: 'open',
        role: 'agent',
        type: 'text',
        content: COPY.proactiveLead,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        // Suggested-prompt chips = the persona.recommendedNext entries as a
        // quick-reply menu (codesearch §4a/§4b lightning-button-menu). The
        // engine fills `options` from persona at runtime; included here as the
        // scripted slot + free-text footer.
        id: 'b-intent-cards',
        phase: 'open',
        role: 'agent',
        type: 'cards',
        content: COPY.freeTextFooter,
        footer: COPY.freeTextReassure,
        optionsFrom: 'persona.recommendedNext',
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },

    // --- phase: plan (intent → graph traversal → composed plan) -----------
    {
        // User picks the lead recommendation; echoed as a user bubble after the
        // freeze-pills delay (§6.1 freeze pattern; §6.2 +300ms).
        id: 'b-user-intent',
        phase: 'plan',
        role: 'user',
        type: 'text',
        content: 'Get your sales activity flowing automatically',
        delayMs: TIMING.USER_ECHO_DELAY_MS,
    },
    {
        // Planning beat — the LLM-as-Executor "thinking" (Predictable Execution
        // Boundary: LLM plans here; deterministic steps execute later — 01 §6).
        id: 'b-planning',
        phase: 'plan',
        role: 'agent',
        type: 'thinking',
        content: COPY.planningThinking,
        thinkingSteps: [
            { label: 'Reading your org context' },
            { label: 'Matching to the best cold-start play' },
            { label: 'Composing your steps' },
        ],
        delayMs: TIMING.REPLY_DELAY_MS,
    },
    {
        id: 'b-plan-composed',
        phase: 'plan',
        role: 'agent',
        type: 'text',
        content: COPY.planComposed,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        // The pinned plan card. The engine fills steps/counter from
        // onboardingEngine.getPlanModel(); this is the scripted slot.
        id: 'b-plan-card',
        phase: 'plan',
        role: 'agent',
        type: 'plan',
        content: null,
        planFrom: 'engine.getPlanModel',
        pinned: true,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },

    // --- phase: step-eac --------------------------------------------------
    {
        id: 'b-eac-intro',
        phase: 'step-eac',
        role: 'agent',
        type: 'text',
        content: COPY.eacIntro,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        // Polymorphic step card for EAC. Renders the detectedContext + CTA; on
        // CTA the engine runs simulateSkillExecution → emits tool + thinking +
        // payoff beats (below are the scripted text framings around them).
        id: 'b-eac-step',
        phase: 'step-eac',
        role: 'agent',
        type: 'step',
        stepId: 'step-eac',
        stepFrom: 'play.cold-start-eac-eci',
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        // Tool-call chip surfaced during execution (codesearch §4f toolMessage).
        id: 'b-eac-tool',
        phase: 'step-eac',
        role: 'agent',
        type: 'tool',
        stepId: 'step-eac',
        content: 'Executing skill: enable-einstein-activity-capture',
        delayMs: TIMING.SKILL_TIER_MS,
    },
    {
        id: 'b-eac-payoff',
        phase: 'step-eac',
        role: 'agent',
        type: 'payoff',
        stepId: 'step-eac',
        payoffFrom: 'play.step-eac.payoff',
        delayMs: TIMING.PAYOFF_REVEAL_MS,
    },
    {
        id: 'b-eac-success',
        phase: 'step-eac',
        role: 'agent',
        type: 'text',
        content: COPY.eacSuccess,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },

    // --- phase: step-eci --------------------------------------------------
    {
        id: 'b-eci-intro',
        phase: 'step-eci',
        role: 'agent',
        type: 'text',
        content: COPY.eciIntro,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        id: 'b-eci-step',
        phase: 'step-eci',
        role: 'agent',
        type: 'step',
        stepId: 'step-eci',
        stepFrom: 'play.cold-start-eac-eci',
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        id: 'b-eci-tool',
        phase: 'step-eci',
        role: 'agent',
        type: 'tool',
        stepId: 'step-eci',
        content: 'Executing skill: enable-einstein-conversation-insights',
        delayMs: TIMING.SKILL_TIER_MS,
    },
    {
        id: 'b-eci-payoff',
        phase: 'step-eci',
        role: 'agent',
        type: 'payoff',
        stepId: 'step-eci',
        payoffFrom: 'play.step-eci.payoff',
        delayMs: TIMING.PAYOFF_REVEAL_MS,
    },
    {
        id: 'b-eci-success',
        phase: 'step-eci',
        role: 'agent',
        type: 'text',
        content: COPY.eciSuccess,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },

    // --- phase: wrap (completion + continuation + gossip write-back) ------
    {
        id: 'b-completion',
        phase: 'wrap',
        role: 'agent',
        type: 'text',
        content: COPY.completion,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        id: 'b-gossip',
        phase: 'wrap',
        role: 'agent',
        type: 'text',
        content: COPY.gossipWriteback,
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
    {
        // Next-best-action chips (03 §3.5 "Want me to set up your pipeline next?").
        id: 'b-nba',
        phase: 'wrap',
        role: 'agent',
        type: 'cards',
        content: 'Want to keep going?',
        options: [
            { id: 'nba-pipeline', label: 'Set up my pipeline next', value: 'build my sales pipeline', iconName: 'utility:opportunity' },
            { id: 'nba-done', label: "I'm good for now", value: '__done__', iconName: 'utility:check' },
        ],
        delayMs: TIMING.REVEAL_STAGGER_MS,
    },
];

// ---------------------------------------------------------------------------
// Public API — read-only accessors.
// ---------------------------------------------------------------------------

/** All beats (deep copies). */
export function getScript() {
    return BEATS.map((b) => JSON.parse(JSON.stringify(b)));
}

/** Beats for a given phase (open|plan|step-eac|step-eci|wrap). */
export function getBeatsForPhase(phase) {
    return BEATS.filter((b) => b.phase === phase).map((b) => JSON.parse(JSON.stringify(b)));
}

/** Single beat by id, or null. */
export function getBeatById(id) {
    const beat = BEATS.find((b) => b.id === id);
    return beat ? JSON.parse(JSON.stringify(beat)) : null;
}

/** The ordered phase list (for the viewport's beat sequencer). */
export function getPhases() {
    return ['open', 'plan', 'step-eac', 'step-eci', 'wrap'];
}

export { TIMING, COPY };
