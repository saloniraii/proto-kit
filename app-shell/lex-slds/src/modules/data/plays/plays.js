/**
 * Plays — curated, ordered paths through the Experience Graph. A play is the
 * "define-once, ship-once" unit: a sequence of polymorphic steps that the
 * Onboarding Coach composes and walks. This is the bespoke content we own
 * (01-scope-canvas TL;DR: "the cold-start job is the bespoke thing we own").
 *
 * Grounding:
 * - Play/step shape mirrors the North Star play JSON: "steps share an id +
 *   lifecycle" (03-design-and-build-spec §2.3 data/plays row; §6 DRY note
 *   "one polymorphic step-card, kind-switched"). prior-prototype §4 plays
 *   inventory (named steps + mode badges = polymorphic step type made visible).
 * - Step KINDS:
 *     'traversal'        — narrative move along a graph edge (from→to). No
 *                          side-effect; advances the conversation/graph cursor.
 *     'skill-directive'  — the a4s-invoke. Carries a skillName + skillDirective
 *                          (skill:// pointer) the Coach dispatches HEADLESSLY
 *                          through the three invocable actions
 *                          (listAiAgentSkills → loadAiAgentSkill →
 *                          executeAiAgentSkillTool). gdocs-B-patterns.md is the
 *                          canonical grounding: Co-worker is a Pattern-B
 *                          Employee agent, three skill actions auto-wired; the
 *                          LLM picks by intent, loads, then loops execute per
 *                          tool. `thinkingSteps[]` simulate that tiered loop;
 *                          `payoff` is the executeAiAgentSkillTool artifact.
 *     'go-config'        — a deterministic toggle/form (Salesforce Go config),
 *                          e.g. sync-settings toggles (prior §5.1 SyncSettings).
 * - The a4s-invoke step's `detectedContext` mirrors prior §5.1's detected-
 *   provider card ("you use Google Workspace — cvega@viennebuena.com").
 * - `thinkingSteps` content fidelity (Email-Auth dependency for EAC; ECI
 *   depends on EAC) grounded in 03 §3.3–3.4 + prior §5.1.
 *
 * PURE DATA. Step `from`/`to`/`nodeId` reference `data/experienceGraph` node
 * ids; step `id`s are referenced by `data/coworkerScript` beats and stepped by
 * `data/onboardingEngine`.
 */

// ---------------------------------------------------------------------------
// Step kind + skill-tier constants (shared vocabulary).
// SKILL_TIERS mirror gdocs-B-patterns.md §"three tiers" (Search/Describe/Execute)
// — onboardingEngine.simulateSkillExecution() emits these as labeled phases.
// ---------------------------------------------------------------------------
const STEP_KINDS = ['traversal', 'skill-directive', 'go-config'];

const SKILL_TIERS = [
    { tier: 1, action: 'platformSkills__listAiAgentSkills', label: 'Searching available skills' },
    { tier: 2, action: 'platformSkills__loadAiAgentSkill', label: 'Loading skill instructions' },
    { tier: 3, action: 'platformSkills__executeAiAgentSkillTool', label: 'Executing skill' },
];

// ===========================================================================
// PLAY 1 — cold-start-eac-eci (the demo play). EAC then ECI, with the EAC
// dependency (Email Auth) surfaced inline. 03 §3 screen-by-screen.
// ===========================================================================
const COLD_START_EAC_ECI = {
    id: 'cold-start-eac-eci',
    title: 'Get your sales activity flowing automatically',
    summary:
        'A white-glove cold-start path: activate Einstein Activity Capture, ' +
        'then turn on Einstein Conversation Insights.',
    // Activation: when the engine should offer/select this play.
    when: { goal: 'get sales activity flowing automatically', role: 'sales-admin', edition: 'Starter' },
    // Entry chips the landing hero surfaces first (03 §3.1). Self-consistent
    // with persona.recommendedNext goals.
    preferredEntries: [
        'get sales activity flowing automatically',
        'turn on activity capture',
        'capture my emails and meetings',
    ],
    // The graph nodes this play touches, in order (for resolveEdges + plan).
    nodes: ['eac', 'eci'],
    steps: [
        {
            id: 'step-eac',
            kind: 'skill-directive',
            nodeId: 'eac',
            label: 'Activate Einstein Activity Capture',
            badge: 'Setup',
            // Conditional inclusion (beat 5): EAC is valuable for anyone doing
            // email/calendar-driven selling. Grounded to the real EAC gate
            // (PermissionsAutomaticActivityCapture) — here keyed off the
            // diagnostic focus. Included for sell/all focus, OR when the biggest
            // challenge is inconsistent follow-up. Declarative (serializable) rule
            // interpreted by the engine — models Agent Script `if @variables...`.
            // `anyOf`: include if ANY clause matches; each clause is field→allowed-values.
            includeWhen: { anyOf: [{ focus: ['sell', 'all'] }, { biggest_challenge: ['followup'] }] },
            description:
                'Sync your emails and meetings into Salesforce automatically.',
            // The headless a4s-invoke: the skill the Coach dispatches.
            skillName: 'enable-einstein-activity-capture',
            skillDirective: 'skill://enable_einstein_activity_capture',
            // Detected-context card (prior §5.1 detected-provider pattern).
            detectedContext: {
                title: 'Google Workspace',
                subtitle: 'cvega@viennebuena.com',
                iconName: 'utility:email',
                note:
                    'Since you use Google Workspace, I can connect your email & ' +
                    'calendar in one step — I’ll need a few permissions, but it’s painless. ✌️🙂',
            },
            ctaLabel: 'Turn on Activity Capture',
            // Inline consent (go-config) the LLM PROPOSES; the customer authorizes
            // it BEFORE the deterministic skill executes — the visible Predictable
            // Execution Boundary (03 §8.2/§8.4: "LLM proposed config → user
            // authorizes → machine executes"). EAC requires Email Auth.
            consent: {
                label: 'Authorize email & calendar access',
                note:
                    'Activity Capture needs permission to read your Google Workspace ' +
                    'email and calendar. You stay in control — you can revoke this in Setup anytime.',
            },
            // Simulated tiered execution narration (the listAiAgentSkills →
            // loadAiAgentSkill → executeAiAgentSkillTool loop, plus the
            // Email-Auth dependency configure — 03 §3.3).
            thinkingSteps: [
                { tier: 1, label: 'Finding the Activity Capture setup skill' },
                { tier: 2, label: 'Reading what Activity Capture needs' },
                { tier: 3, label: 'Checking email connection — found Google Workspace' },
                { tier: 3, label: 'Authorizing email & calendar access (Email Auth)', dependsOn: 'email-auth' },
                { tier: 3, label: 'Enabling Einstein Activity Capture in your org' },
            ],
            // The executeAiAgentSkillTool artifact rendered inline after success.
            payoff: {
                type: 'activity-timeline',
                title: 'Activity Capture is on',
                message:
                    'Your emails and meetings now sync into Salesforce ' +
                    'automatically — no manual logging. 🎉',
                // Mini synced-activity timeline (03 §3.3 "mini synced-activity timeline").
                items: [
                    { iconName: 'standard:email', label: 'Email — Re: Q3 renewal', meta: 'synced just now' },
                    { iconName: 'standard:event', label: 'Meeting — Vienne Buena intro call', meta: 'tomorrow, 10:00 AM' },
                    { iconName: 'standard:email', label: 'Email — Pricing follow-up', meta: 'synced 2m ago' },
                ],
                unlocksNodeId: 'eci', // surface the edge resolve
            },
        },
        {
            id: 'step-eci',
            kind: 'skill-directive',
            nodeId: 'eci',
            label: 'Turn on Einstein Conversation Insights',
            badge: 'Setup',
            // Conditional inclusion (beat 5): ECI is only valuable if the user
            // actually uses the CALL tooling it's built on. Grounded to the real
            // ECI applicability signal (CapabilitiesSupportsEinsteinConversationInsights).
            // Include only when the focus is sales-y AND there's a team to run
            // calls (not solo) — omit for a solo user, a support/market-only
            // focus, or a "starting fresh" org with no calls yet.
            // `allOf`: include only if EVERY clause matches. team_size uses `not`
            // to exclude the solo value.
            includeWhen: { allOf: [{ focus: ['sell', 'all'] }, { team_size: { not: ['solo'] } }] },
            description:
                'Transcribe and analyze your sales calls for next steps and mentions.',
            skillName: 'enable-einstein-conversation-insights',
            skillDirective: 'skill://enable_einstein_conversation_insights',
            detectedContext: {
                title: 'Activity Capture is active',
                subtitle: 'ECI builds on it',
                iconName: 'utility:success',
                note:
                    'Now that Activity Capture is on, Conversation Insights is ' +
                    'unblocked — it builds right on top of it.',
            },
            ctaLabel: 'Turn on Conversation Insights',
            // The EAC dependency is now satisfied — show the edge resolve
            // (03 §3.4 "depends on EAC ✓, so it's unblocked").
            requiresNodeId: 'eac',
            thinkingSteps: [
                { tier: 1, label: 'Finding the Conversation Insights setup skill' },
                { tier: 2, label: 'Reading what Conversation Insights needs' },
                { tier: 3, label: 'Confirming dependency — Activity Capture ✓', dependsOn: 'eac' },
                { tier: 3, label: 'Enabling Einstein Conversation Insights in your org' },
            ],
            payoff: {
                type: 'call-summary',
                title: 'Conversation Insights is on',
                message:
                    'Your recorded calls will now be transcribed and summarized ' +
                    'automatically. Here’s a sample. 🎉',
                // Sample call summary (03 §3.4 "sample call summary").
                summary: {
                    callTitle: 'Discovery call — Vienne Buena',
                    durationLabel: '24 min',
                    nextSteps: ['Send pricing one-pager', 'Loop in the VP of Sales'],
                    mentions: ['Competitor: Northwind', 'Budget: Q4', 'Timeline: 6 weeks'],
                },
                unlocksNodeId: 'customize-pipeline',
            },
        },
    ],
};

// ===========================================================================
// PLAY 2 — build-sales-pipeline (a tiny stub). Demonstrates define-once /
// ship-once: a second play composed from the same step vocabulary, showing a
// traversal + a go-config + a skill-directive. Surfaced as the completion
// next-best-action (03 §3.5 "Want me to set up your pipeline next?").
// ===========================================================================
const BUILD_SALES_PIPELINE = {
    id: 'build-sales-pipeline',
    title: 'Build your sales pipeline',
    summary: 'Shape your opportunity stages, then invite your team. (Stub.)',
    when: { goal: 'build my sales pipeline', role: 'sales-admin' },
    preferredEntries: ['build my sales pipeline', 'set up my pipeline', 'add my team'],
    nodes: ['customize-pipeline', 'add-team'],
    steps: [
        {
            id: 'step-pipeline-intro',
            kind: 'traversal',
            from: 'eci',
            to: 'customize-pipeline',
            label: 'Plan your pipeline',
            badge: 'Explore',
            description: 'A quick look at how your team sells before we shape stages.',
        },
        {
            id: 'step-pipeline-stages',
            kind: 'go-config',
            nodeId: 'customize-pipeline',
            label: 'Customize opportunity stages',
            badge: 'Setup',
            description: 'Reorder the stages to match how your team actually sells.',
            // go-config form descriptor (toggle/form). The renderer reads `form`.
            form: {
                type: 'reorder-list',
                fieldLabel: 'Pipeline stages',
                options: ['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Closed Won'],
            },
            ctaLabel: 'Save pipeline',
            payoff: {
                type: 'pipeline',
                title: 'Pipeline saved',
                message: 'Your opportunity path now matches how your team sells.',
                stages: ['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Closed Won'],
            },
        },
        {
            id: 'step-pipeline-team',
            kind: 'skill-directive',
            nodeId: 'add-team',
            label: 'Invite your sales team',
            badge: 'Setup',
            description: 'Bring the people who sell alongside you into Salesforce.',
            skillName: 'invite-team-members',
            skillDirective: 'skill://invite_team_members',
            detectedContext: {
                title: 'Slack workspace detected',
                subtitle: 'Vienne Buena',
                iconName: 'utility:user',
                note: 'I can pull your teammates from Slack to invite them.',
            },
            ctaLabel: 'Add from Slack',
            thinkingSteps: [
                { tier: 1, label: 'Finding the user-provisioning skill' },
                { tier: 2, label: 'Reading what inviting teammates needs' },
                { tier: 3, label: 'Pulling teammates from Slack' },
                { tier: 3, label: 'Sending invites' },
            ],
            payoff: {
                type: 'team',
                title: 'Invites sent',
                message: 'Your teammates are on their way into Salesforce. 🎉',
                members: [
                    { name: 'Harry Boone', role: 'Seller' },
                    { name: 'Lee Hao', role: 'Sales Manager' },
                    { name: 'Lisa Zhang', role: 'Seller' },
                ],
            },
        },
    ],
};

const PLAYS = [COLD_START_EAC_ECI, BUILD_SALES_PIPELINE];

// ---------------------------------------------------------------------------
// Public API — read-only accessors. Deep-ish copies so the engine can attach
// lifecycle state to step instances without mutating the fixture.
// ---------------------------------------------------------------------------

function cloneStep(step) {
    // Structured clone of a step incl. nested descriptors (thinkingSteps,
    // detectedContext, payoff, form). No functions inside, so JSON round-trip
    // is safe and keeps the fixture immutable.
    return JSON.parse(JSON.stringify(step));
}

function clonePlay(play) {
    return { ...play, when: { ...play.when }, nodes: [...play.nodes], preferredEntries: [...play.preferredEntries], steps: play.steps.map(cloneStep) };
}

/** All plays (deep copies). */
export function getAllPlays() {
    return PLAYS.map(clonePlay);
}

/** Single play by id, or null. */
export function getPlayById(id) {
    const play = PLAYS.find((p) => p.id === id);
    return play ? clonePlay(play) : null;
}

/**
 * Find the play whose activation matches a goal string (case-insensitive,
 * checked against `when.goal` and `preferredEntries`). Returns null if none.
 * The engine's selectIntent() uses this.
 */
export function findPlayByGoal(goal) {
    if (!goal) return null;
    const needle = String(goal).trim().toLowerCase();
    const play = PLAYS.find((p) => {
        if (p.when && p.when.goal && p.when.goal.toLowerCase() === needle) return true;
        return p.preferredEntries.some((e) => e.toLowerCase() === needle || needle.includes(e.toLowerCase()) || e.toLowerCase().includes(needle));
    });
    return play ? clonePlay(play) : null;
}

/** A single step (deep copy) by its id, searching across all plays. */
export function getStepById(stepId) {
    for (const play of PLAYS) {
        const step = play.steps.find((s) => s.id === stepId);
        if (step) return cloneStep(step);
    }
    return null;
}

export { STEP_KINDS, SKILL_TIERS };
