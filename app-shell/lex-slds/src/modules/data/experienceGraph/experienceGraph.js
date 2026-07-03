/**
 * Experience Graph fixture — the customer-intent "map" the Onboarding Coach
 * traverses. Nodes are *experiences* (a value a user wants); edges encode the
 * relationships between them (prerequisite | alternative | blocker | unlocks).
 *
 * Grounding:
 * - Node shape mirrors the North Star experience-graph node
 *   ({id, title, category, tags, feature ref, plays[]}) — see
 *   03-design-and-build-spec.md §2.3 (data/experienceGraph row) and
 *   prior-prototype-behavior.md §3–§4 (intent → focus subgraph → curated Play).
 * - The `feature` ref ({source, featureApiName}) is the "skill-pointer node
 *   type": the node points AT a setup capability rather than re-describing it.
 *   Grounded in 01-scope-canvas §2 ("Experience-graph nodes will *point at*
 *   those skills") and gdocs-B-patterns.md §SYNTHESIS (stable `skill://` ref).
 * - Edge `rel` vocabulary (prerequisite|alternative|blocker|unlocks) is the
 *   spec's edge model (03 §2.3). The load-bearing pair for the EAC+ECI play:
 *   Email Auth is a `prerequisite` for EAC; EAC `unlocks` ECI (ECI depends on
 *   EAC — 03 §3 step 4; prior-prototype §5.1 Email-Auth dependency).
 *
 * This module is PURE DATA: no imports, no DOM, browser-runnable as plain JS.
 * IDs here are the single source of truth — `data/plays` traversal steps and
 * `data/onboardingEngine.resolveEdges()` reference these node ids verbatim.
 */

// ---------------------------------------------------------------------------
// Nodes — customer-intent experiences.
// `category` ∈ learn | explore | setup (the prior proto's mode taxonomy:
// prior-prototype-behavior.md §4.2 mode badges 📚 Learn / 🧭 Explore / ⚙️ Setup).
// `feature.source` ∈ 'a4s' (Agentforce for Setup) | 'codey' (CAP/NLD skills) |
// 'go' (Salesforce Go config) — 01-scope-canvas §1 (setup consolidating on
// skills over Codey's ~8,500 setup APIs; A4S headless passthru).
// `plays` lists play ids (in data/plays) that activate this node.
// ---------------------------------------------------------------------------
const NODES = [
    {
        id: 'eac',
        title: 'Activate Einstein Activity Capture',
        category: 'setup',
        summary:
            'Sync emails and calendar events into Salesforce automatically, ' +
            'so every customer interaction is captured without manual logging.',
        tags: ['activity', 'email', 'calendar', 'sales-productivity', 'cold-start'],
        // The node points at the A4S setup skill rather than describing the steps.
        feature: { source: 'a4s', featureApiName: 'EinsteinActivityCapture' },
        skillRef: 'skill://enable_einstein_activity_capture',
        plays: ['cold-start-eac-eci'],
    },
    {
        id: 'eci',
        title: 'Turn on Einstein Conversation Insights',
        category: 'setup',
        summary:
            'Transcribe and analyze sales calls — surface next steps, mentions, ' +
            'and competitor signals automatically from recorded conversations.',
        tags: ['conversation', 'calls', 'insights', 'revenue-intelligence', 'cold-start'],
        feature: { source: 'a4s', featureApiName: 'EinsteinConversationInsights' },
        skillRef: 'skill://enable_einstein_conversation_insights',
        // ECI depends on EAC (the unlocks edge below) — both live on the play.
        plays: ['cold-start-eac-eci'],
    },
    {
        // Dependency node: EAC's prerequisite. Surfaced inside the EAC skill
        // execution as the "configure dependency" thinking-step (03 §3 step 3).
        id: 'email-auth',
        title: 'Connect your email & calendar',
        category: 'setup',
        summary:
            'Authorize Salesforce to read your mailbox and calendar (Google ' +
            'Workspace or Microsoft 365). The auth grant EAC builds on.',
        tags: ['email', 'auth', 'oauth', 'google-workspace', 'microsoft-365'],
        feature: { source: 'go', featureApiName: 'EmailRelayAndAuth' },
        skillRef: 'skill://connect_email_provider',
        plays: [],
    },
    // --- Context neighbors (not on the cold-start path, but show the graph is
    // a real map, and give resolveEdges() something to surface as "what's next"
    // / "what this unlocks"). prior-prototype-behavior.md §4 plays inventory. ---
    {
        id: 'activity-capture-timeline',
        title: 'See your synced activity timeline',
        category: 'explore',
        summary:
            'The payoff surface for EAC: a unified timeline of synced emails, ' +
            'meetings, and logged calls on every record.',
        tags: ['activity', 'timeline', 'payoff'],
        feature: { source: 'go', featureApiName: 'ActivityTimeline' },
        skillRef: null,
        plays: [],
    },
    {
        id: 'conversation-insights-summary',
        title: 'Review an AI call summary',
        category: 'explore',
        summary:
            'The payoff surface for ECI: an auto-generated summary of a recorded ' +
            'call with detected next steps and mentions.',
        tags: ['conversation', 'insights', 'summary', 'payoff'],
        feature: { source: 'go', featureApiName: 'CallSummary' },
        skillRef: null,
        plays: [],
    },
    {
        id: 'customize-pipeline',
        title: 'Customize your sales pipeline',
        category: 'setup',
        summary:
            'Shape opportunity stages to match how your team actually sells — ' +
            'the natural next step after activity is flowing.',
        tags: ['pipeline', 'opportunity', 'stages', 'sales'],
        feature: { source: 'a4s', featureApiName: 'OpportunityPipelineSetup' },
        skillRef: 'skill://customize_sales_pipeline',
        plays: ['build-sales-pipeline'],
    },
    {
        id: 'add-team',
        title: 'Invite your sales team',
        category: 'setup',
        summary:
            'Bring the people who sell alongside you into Salesforce so activity ' +
            'and pipeline are shared.',
        tags: ['team', 'users', 'invite', 'sales'],
        feature: { source: 'a4s', featureApiName: 'UserProvisioning' },
        skillRef: 'skill://invite_team_members',
        plays: ['build-sales-pipeline', 'cold-start-adoption'],
    },
    // --- Adoption-plan nodes (the reference "Getting Started" 5-step arc:
    // vault 15-downstream-story-build-spec). These are LEARN/EXPLORE guided-
    // content experiences (Pathways/IAG family per HLD 262 — NOT Coworker HXL),
    // which is why their in-well analogs get badged "needs extension" (a real
    // tour/spotlight has no tile). ---
    {
        id: 'get-bearings',
        title: 'Get your bearings',
        category: 'learn',
        summary:
            'A 5-minute guided tour of the Salesforce UI — App Launcher, a sample ' +
            'record, the home dashboard, and the key terms worth knowing.',
        tags: ['tour', 'orientation', 'ui', 'glossary', 'cold-start'],
        // Guided content, not an A4S setup skill — points at the Pathways/IAG
        // guidance surface (HLD 262 "Getting Started" tour), badged Proposed.
        feature: { source: 'go', featureApiName: 'GettingStartedTour' },
        skillRef: null,
        plays: ['cold-start-adoption'],
    },
    {
        id: 'see-in-action',
        title: 'See Salesforce in action',
        category: 'learn',
        summary:
            'A short product demo tailored to your focus — Sales, Service, or ' +
            'Marketing — so you can see the shape of the work before you do it.',
        tags: ['demo', 'orientation', 'sales', 'service', 'marketing', 'cold-start'],
        feature: { source: 'go', featureApiName: 'ProductDemo' },
        skillRef: null,
        plays: ['cold-start-adoption'],
    },
    {
        id: 'first-lead',
        title: 'Process your first lead',
        category: 'explore',
        summary:
            'A hands-on guided walkthrough of working a real lead end to end — ' +
            'open it, log activity, qualify, and convert.',
        tags: ['lead', 'walkthrough', 'hands-on', 'coach-mark', 'cold-start'],
        // Interactive in-app walkthrough (Pathways coach-marks) — the reference
        // takes over the host app for this; our in-well checklist analog is
        // badged needs-extension (no spotlight/coach-mark tile exists).
        feature: { source: 'go', featureApiName: 'GuidedWalkthrough' },
        skillRef: null,
        plays: ['cold-start-adoption'],
    },
];

// ---------------------------------------------------------------------------
// Edges — relationships between experiences.
// rel ∈ prerequisite | alternative | blocker | unlocks (03 §2.3).
//  - prerequisite: `from` must exist before `to` can run (gates `to`).
//  - unlocks:      completing `from` makes `to` newly available/recommended.
//  - alternative:  `from` and `to` are substitutable choices.
//  - blocker:      `from` being active prevents/conflicts with `to`.
// ---------------------------------------------------------------------------
const EDGES = [
    // Email Auth is the prerequisite EAC configures as a dependency (03 §3.3).
    { from: 'email-auth', to: 'eac', rel: 'prerequisite' },
    // The keystone of the play: EAC unlocks ECI (03 §3.4 "depends on EAC ✓").
    { from: 'eac', to: 'eci', rel: 'unlocks' },
    // EAC's payoff experience becomes available once EAC is on.
    { from: 'eac', to: 'activity-capture-timeline', rel: 'unlocks' },
    { from: 'eci', to: 'conversation-insights-summary', rel: 'unlocks' },
    // After activity is flowing, pipeline + team are the recommended next plays
    // (the completion/continuation re-engagement loop — 03 §3.5).
    { from: 'eci', to: 'customize-pipeline', rel: 'unlocks' },
    { from: 'customize-pipeline', to: 'add-team', rel: 'unlocks' },
    // ECI's manual alternative (illustrative alternative edge).
    { from: 'eci', to: 'conversation-insights-summary', rel: 'alternative' },
    // --- Adoption arc (the reference 5-step "Getting Started" progression).
    // Each step unlocks the next; step 4 "set up your first goal" is where EAC
    // (connect email/calendar → sync settings) is woven in conditionally. ---
    { from: 'get-bearings', to: 'see-in-action', rel: 'unlocks' },
    { from: 'see-in-action', to: 'first-lead', rel: 'unlocks' },
    { from: 'first-lead', to: 'eac', rel: 'unlocks' },
    { from: 'eac', to: 'add-team', rel: 'unlocks' },
];

// ---------------------------------------------------------------------------
// Public API — read-only accessors. Return copies so callers can't mutate the
// fixture (matches data/leads.getAllLeads spread idiom).
// ---------------------------------------------------------------------------

/** All nodes (shallow copies). */
export function getAllNodes() {
    return NODES.map((n) => ({ ...n }));
}

/** All edges (shallow copies). */
export function getAllEdges() {
    return EDGES.map((e) => ({ ...e }));
}

/** Single node by id, or null. */
export function getNodeById(id) {
    const node = NODES.find((n) => n.id === id);
    return node ? { ...node } : null;
}

/** Edges originating at `nodeId`. */
export function getOutgoingEdges(nodeId) {
    return EDGES.filter((e) => e.from === nodeId).map((e) => ({ ...e }));
}

/** Edges pointing into `nodeId`. */
export function getIncomingEdges(nodeId) {
    return EDGES.filter((e) => e.to === nodeId).map((e) => ({ ...e }));
}

/**
 * Resolve the relationship neighborhood of a node, grouped by relation.
 * Used by the engine to show "EAC unlocks ECI" and "Email Auth is required
 * for EAC" inline. Returns hydrated neighbor nodes, not just ids.
 *
 *   { prerequisites: [node], unlocks: [node], alternatives: [node], blockers: [node] }
 */
export function getRelatedNodes(nodeId) {
    const buckets = { prerequisites: [], unlocks: [], alternatives: [], blockers: [] };
    const relToBucket = {
        prerequisite: 'prerequisites',
        unlocks: 'unlocks',
        alternative: 'alternatives',
        blocker: 'blockers',
    };
    for (const edge of EDGES) {
        // A prerequisite/blocker is something pointing INTO this node;
        // unlocks/alternatives are things this node points OUT to.
        if ((edge.rel === 'prerequisite' || edge.rel === 'blocker') && edge.to === nodeId) {
            const node = getNodeById(edge.from);
            if (node) buckets[relToBucket[edge.rel]].push({ ...node, rel: edge.rel });
        }
        if ((edge.rel === 'unlocks' || edge.rel === 'alternative') && edge.from === nodeId) {
            const node = getNodeById(edge.to);
            if (node) buckets[relToBucket[edge.rel]].push({ ...node, rel: edge.rel });
        }
    }
    return buckets;
}

/** Nodes that list `playId` in their `plays[]` (reverse index). */
export function getNodesForPlay(playId) {
    return NODES.filter((n) => n.plays.includes(playId)).map((n) => ({ ...n }));
}

// Relation vocabulary, exported for callers that label edges in the UI.
const RELATIONS = ['prerequisite', 'alternative', 'blocker', 'unlocks'];

export { RELATIONS };
