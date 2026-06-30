/**
 * Persona Engine fixture — the durable, cross-surface context bus that lets
 * the Onboarding Coach "start from what we already know" instead of a blank
 * prompt.
 *
 * Grounding:
 * - 01-scope-canvas §3 ("The Persona Engine — durable cross-surface asset"):
 *   every harness answers the same first questions — *Who is this user? What
 *   are they trying to do? What's next?* Ambient context, not just user input
 *   (script completions, observed Yukon activity, free-text intent). Federated
 *   over MCP — read AND write ("gossip about the user" across agents).
 * - 03-design-and-build-spec §2.3 (data/persona row) + §3.1 (persona-aware
 *   opening leads with the highest-value next step).
 * - Persona identity resolved in 03 §7 / prior-prototype §11: pick ONE persona
 *   — Carmen Vega, sales admin at "Vienne Buena", Starter trial. (The prior
 *   proto had a Carmen/Peyton + viennebuena/viennebuona drift; we normalize to
 *   Carmen Vega @ viennebuena.com here.)
 *
 * PURE DATA. The corpus + signals drive `data/coworkerScript`'s opening copy
 * and `data/onboardingEngine.createEngine(persona)`. `recommendedNext` /
 * `completedScripts` reference play + node ids from `data/plays` /
 * `data/experienceGraph`.
 */

// ---------------------------------------------------------------------------
// The user record — identity + org context (the "who is this user" answer).
// org.edition 'Starter' + trial:true is the cold-start trial org (03 §2.1
// "Demo context = Starter Suite … most faithful cold-start trial org").
// ---------------------------------------------------------------------------
const USER = {
    id: 'u-carmen-vega',
    firstName: 'Carmen',
    lastName: 'Vega',
    displayName: 'Carmen Vega',
    handle: '@Carmen Vega', // verbatim opening token — prior-prototype §10
    initials: 'CV',
    email: 'cvega@viennebuena.com',
    role: 'sales-admin', // new sales-team admin (03 §3.1)
    roleLabel: 'Sales Admin',
    emailProvider: 'google-workspace', // detected provider for the EAC step (prior §5.1)
    emailProviderLabel: 'Google Workspace',
    org: {
        name: 'Vienne Buena',
        edition: 'Starter', // Starter Suite trial (03 §2.1)
        trial: true,
        cloud: 'sales',
        provisionedDaysAgo: 1, // brand-new — cold start
    },
};

// ---------------------------------------------------------------------------
// Interests / goals the engine can match an intent against. Sell/Support/Market
// is the experience graph's first branch (prior-prototype §3.2). Carmen is
// sales-focused, so "sell" leads.
// ---------------------------------------------------------------------------
const INTERESTS = ['sell', 'sales-productivity', 'activity-capture', 'pipeline'];

// ---------------------------------------------------------------------------
// Signals — Yukon-style ambient observations ("what they've used"). These are
// what let the opening be proactive rather than a blank prompt (01 §3 "ambient
// context"; 03 §3.1 "the Persona Engine already knows the user is a new
// sales-team admin in a trial"). source ∈ yukon | datacloud | script | intent.
// ---------------------------------------------------------------------------
const SIGNALS = [
    {
        id: 'sig-edition',
        source: 'yukon',
        label: 'Provisioned a Starter Suite trial org',
        detail: 'Sales cloud, 1 day ago — nothing connected yet.',
        weight: 0.9,
        observedDaysAgo: 1,
    },
    {
        id: 'sig-role',
        source: 'yukon',
        label: 'Set up as the org admin',
        detail: 'First and only user; admin profile.',
        weight: 0.8,
        observedDaysAgo: 1,
    },
    {
        id: 'sig-email-provider',
        source: 'datacloud',
        label: 'Uses Google Workspace',
        detail: 'cvega@viennebuena.com — eligible for one-click email sync.',
        weight: 0.7,
        observedDaysAgo: 1,
    },
    {
        id: 'sig-no-activity',
        source: 'yukon',
        label: 'No activity captured yet',
        detail: 'Zero logged emails, meetings, or calls — the cold-start gap.',
        weight: 0.95,
        observedDaysAgo: 0,
    },
];

// ---------------------------------------------------------------------------
// Story arc — scripts the user has already completed (write-back target of the
// "gossip" loop). Empty at cold start; the engine appends here on completion
// (01 §3 "persistent user story-arc from script completions"). Shape kept so
// the engine can push {scriptId, completedNodes, completedAt} entries.
// ---------------------------------------------------------------------------
const COMPLETED_SCRIPTS = [
    // (cold start — none yet) e.g. { scriptId: 'cold-start-eac-eci',
    //   completedNodes: ['eac', 'eci'], completedAt: '2026-06-29T...' }
];

// ---------------------------------------------------------------------------
// Recommended next — the persona-aware opening recommendation + alternates.
// The first entry is the "highest-value next step" the Coach leads with
// (03 §3.1: "Get your sales activity flowing automatically" + 2 alt chips).
// `goal` strings are what onboardingEngine.selectIntent(goal) matches on;
// `playId`/`nodeId` reference data/plays + data/experienceGraph.
// ---------------------------------------------------------------------------
const RECOMMENDED_NEXT = [
    {
        id: 'rec-eac-eci',
        rank: 1,
        goal: 'get sales activity flowing automatically',
        title: 'Get your sales activity flowing automatically',
        description:
            'Turn on Activity Capture and Conversation Insights so every email, ' +
            'meeting, and call lands in Salesforce on its own.',
        iconName: 'utility:sync',
        playId: 'cold-start-eac-eci',
        nodeId: 'eac',
        reason: 'You just started a sales trial and nothing is connected yet.',
    },
    {
        id: 'rec-pipeline',
        rank: 2,
        goal: 'build my sales pipeline',
        title: 'Build your sales pipeline',
        description: 'Shape opportunity stages and invite the team who sells with you.',
        iconName: 'utility:opportunity',
        playId: 'build-sales-pipeline',
        nodeId: 'customize-pipeline',
        reason: 'A natural next step once activity is flowing.',
    },
    {
        id: 'rec-explore',
        rank: 3,
        goal: 'not sure — help me figure out where to start',
        title: "Not sure? Help me figure out where to start",
        description: 'Tell me about your team and I will suggest what to set up first.',
        iconName: 'utility:help',
        playId: null,
        nodeId: null,
        reason: 'The open-ended entry — routes to intent classification.',
    },
];

// ---------------------------------------------------------------------------
// Context corpus — the narrative the Coach can paraphrase in its planning beat
// ("Looking at your org… you're in a Starter trial, sales-focused, nothing
// connected yet" — 03 §3.2). The four canonical Persona-Engine questions
// (01 §3). Each value is plain prose the script can quote.
// ---------------------------------------------------------------------------
const CONTEXT_CORPUS = {
    whoIsThisUser:
        'Carmen Vega, the admin and first user of a brand-new Vienne Buena ' +
        'Starter Suite trial. Sales-focused. Uses Google Workspace for email ' +
        'and calendar.',
    whatAreTheyTryingToDo:
        'Get up and running on Salesforce fast — see value without a long ' +
        'manual setup. As a sales admin she wants her team’s activity and ' +
        'conversations captured automatically.',
    whatHaveTheyDone:
        'Provisioned the trial org yesterday and set herself up as admin. ' +
        'Nothing else is connected — no email sync, no activity, no insights.',
    whatWeRecommended:
        'Lead with the highest-value cold-start hook: activate Einstein ' +
        'Activity Capture, then Einstein Conversation Insights — the foyer, ' +
        'not the whole catalog.',
};

// ---------------------------------------------------------------------------
// Public API — read-only accessors.
// ---------------------------------------------------------------------------

/**
 * The full persona snapshot the engine consumes
 * (`createEngine(getPersona())`). Deep-ish copy so the engine can layer
 * mutable state above it without touching the fixture.
 */
export function getPersona() {
    return {
        user: { ...USER, org: { ...USER.org } },
        interests: [...INTERESTS],
        signals: SIGNALS.map((s) => ({ ...s })),
        completedScripts: COMPLETED_SCRIPTS.map((c) => ({ ...c })),
        recommendedNext: RECOMMENDED_NEXT.map((r) => ({ ...r })),
        contextCorpus: { ...CONTEXT_CORPUS },
    };
}

/** Just the user identity record. */
export function getUser() {
    return { ...USER, org: { ...USER.org } };
}

/** Ambient signals (Yukon/Data-Cloud observations). */
export function getSignals() {
    return SIGNALS.map((s) => ({ ...s }));
}

/** The ranked recommendations (recommendedNext[0] is the lead). */
export function getRecommendations() {
    return RECOMMENDED_NEXT.map((r) => ({ ...r }));
}

/** The single highest-value lead recommendation. */
export function getLeadRecommendation() {
    return RECOMMENDED_NEXT.reduce((best, r) => (r.rank < best.rank ? r : best));
}

/** The four-question context corpus (for the planning-beat copy). */
export function getContextCorpus() {
    return { ...CONTEXT_CORPUS };
}

export { CONTEXT_CORPUS };
