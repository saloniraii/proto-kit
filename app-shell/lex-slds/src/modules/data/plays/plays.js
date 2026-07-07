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
// 'guided-tour' — a LEARN/EXPLORE guided-content step (Pathways/IAG family, not
// an A4S skill): a tour, demo, or in-app walkthrough. No headless skill execute;
// its payoff is guided-content (glossary cards, a demo recap, a coach-mark
// checklist). Added for the reference "Getting Started" adoption arc (vault 15).
const STEP_KINDS = ['traversal', 'skill-directive', 'go-config', 'guided-tour'];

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
// PLAY 2 — cold-start-adoption (the reference "Getting Started" 5-step arc).
// The downstream story ported from the mariafernanda-arano reference
// (vault 11 + vault 15-downstream-story-build-spec). This is the SPINE the user
// approved: 5 guided adoption steps (tour → demo → first lead → set up first
// goal → add team), with EAC (and ECI) woven into step 4 as CONDITIONAL nodes
// via includeWhen — so the activation narrative rides inside the adoption
// narrative rather than replacing it.
//
// Payoff types introduced here (rendered by new viewport record kinds — vault 15):
//   'glossary'            — key-term cards after the UI tour (step 1).
//   'demo-recap'          — a "here's what you saw" recap after the demo (step 2).
//   'coachmark-checklist' — a ticking checklist analog of the reference's
//                           coach-mark spotlight walkthrough (step 3).
//   'agenda'              — the synced-calendar agenda after connecting
//                           email/calendar (step 4 = EAC).
//   'team'               — the invited-teammates card (step 5; reused from
//                          build-sales-pipeline's team step).
// Copy is VERBATIM from the reference stills (.qa-screens/ref-crawl-2/), reworded
// only to say "Coworker" not "Agentforce".
// ===========================================================================
const COLD_START_ADOPTION = {
    id: 'cold-start-adoption',
    title: 'Get started with Salesforce',
    summary:
        'A guided getting-started arc: get your bearings, see Salesforce in ' +
        'action, process your first lead, set up your first goal, and add your team.',
    when: { goal: 'show me around', role: 'sales-admin', edition: 'Starter' },
    preferredEntries: [
        'show me around',
        'get started with salesforce',
        'help me learn salesforce',
        'not sure',
    ],
    nodes: ['get-bearings', 'see-in-action', 'first-lead', 'eac', 'add-team'],
    steps: [
        // -- Step 1: Get your bearings (UI tour → glossary payoff) -----------
        {
            id: 'step-bearings',
            kind: 'guided-tour',
            nodeId: 'get-bearings',
            label: 'Get your bearings',
            subtitle: '5-min UI tour',
            badge: 'Learn',
            mode: '📚',
            durationLabel: '~3 min',
            description:
                "Let's start with a quick tour of Salesforce — the App Launcher, " +
                'a sample record, your home dashboard, and the terms worth knowing.',
            ctaLabel: 'Start the tour ↗',
            // Grounded (vault 17 Q2 + vault 18, mosaic core-262-patch): there is NO
            // inline video/tour/iframe tile in HXL and iframes are blocked in
            // agentic clients — the tour opens EXTERNALLY in a new tab. Canonically
            // (SLDS Buttons: navigation → links; frontend-design: no false
            // affordances) the beat is a text LINK, not a decorative poster.
            // tile/link is Beta on ACC; new-tab is host-decided (no target prop 262).
            external: true,
            // The REAL production Arcade (core pathways-impl ArcadeCatalog.java →
            // "Welcome to Salesforce" Tour). href opens the genuine hosted Arcade.
            media: {
                href: 'https://app.arcade.software/XoH7GSvhuQY5QPWNDYzt',
                ctaLabel: 'Watch the tour',
            },
            launchNote:
                "Here's a quick tour of Salesforce — give it a watch, then come " +
                "back and let me know when you're done.",
            doneLabel: 'Done',
            payoff: {
                type: 'glossary',
                title: 'Nice work! Here are the key terms worth knowing:',
                terms: [
                    { term: 'Object', definition: 'A category of data, like Leads or Cases.', iconName: 'standard:record' },
                    { term: 'Record', definition: 'A single entry. One lead, one deal.', iconName: 'standard:record_lookup' },
                    { term: 'App', definition: 'A set of tools grouped around a job.', iconName: 'standard:app' },
                    { term: 'Coworker', definition: 'Your AI assistant, always available.', iconName: 'standard:bot' },
                ],
                advanceLabel: 'On to Step 2',
            },
        },
        // -- Step 2: See SF in action (demo → recap payoff) ------------------
        {
            id: 'step-demo',
            kind: 'guided-tour',
            nodeId: 'see-in-action',
            label: 'See SF in action',
            subtitle: 'Sales demo',
            badge: 'Learn',
            mode: '📚',
            durationLabel: '~4 min',
            description:
                'A short demo of how it all fits together — tailored to how you ' +
                'want to use Salesforce.',
            ctaLabel: 'Watch the demo ↗',
            external: true,
            // The REAL production Arcade (core pathways-impl ArcadeCatalog.java →
            // "What is Salesforce?"). href opens the genuine hosted Arcade.
            media: {
                href: 'https://app.arcade.software/LSsoGa5z96elnWcD81OB',
                ctaLabel: 'Watch the demo',
            },
            launchNote:
                "Here's a short demo of how it all fits together — give it a " +
                "watch, then come back and let me know when you're done.",
            doneLabel: 'Done',
            payoff: {
                type: 'demo-recap',
                title: "Here's what you just saw:",
                points: [
                    'How leads become opportunities as they move through your pipeline',
                    'Where your day-to-day work lives — records, list views, and the home dashboard',
                    'How Coworker helps at each step, right in the flow',
                ],
                advanceLabel: 'On to Step 3',
            },
        },
        // -- Step 3: Try something real (Process First Lead → coach-mark) ----
        {
            id: 'step-first-lead',
            kind: 'guided-tour',
            nodeId: 'first-lead',
            label: 'Try something real',
            subtitle: 'Process Your First Lead',
            badge: 'Explore',
            mode: '🧭',
            durationLabel: '~5 min',
            description:
                "Let's work a real lead together, start to finish. I've created a " +
                'sample lead using your information — we\'ll open it, log activity, ' +
                'qualify it, and convert it.',
            ctaLabel: 'Start the walkthrough',
            // The reference takes over the host app with coach-marks; our in-well
            // analog is a ticking checklist (see coachmark-checklist payoff).
            launchNote:
                "Let's get started with your lead in the Sales App. We've created a " +
                'sample lead using your information.',
            payoff: {
                type: 'coachmark-checklist',
                title: 'Process your first lead',
                subtitle: 'This is your lead. Follow along and check each step off.',
                // The reference's 7-item pathway checklist (verbatim).
                items: [
                    'Go to Lead Record',
                    'Send an Email',
                    'Create a Task',
                    'Explore To Do List',
                    'Convert the Lead',
                    'View the Account',
                    'View the Contact',
                ],
                successTitle: 'You processed your first lead! 🎉',
                successMessage:
                    "That's the core loop of selling in Salesforce — every deal " +
                    'follows the same shape.',
                advanceLabel: 'On to Step 4',
            },
        },
        // -- Step 4: Set up your first goal (connect email/cal = EAC) --------
        // This is the reference's "connect Google Workspace → sync settings →
        // agenda" step. It IS Einstein Activity Capture. EAC is woven in here as
        // a CONDITIONAL node (its includeWhen from the original play): included
        // for sell/all focus OR inconsistent-follow-up challenge; omitted for a
        // support/market-only user who wouldn't benefit.
        {
            id: 'step-eac',
            kind: 'skill-directive',
            nodeId: 'eac',
            label: 'Set up your first goal',
            subtitle: 'Sell more effectively',
            badge: 'Setup',
            mode: '⚙️',
            // Conditional inclusion (beat 5 mechanism): keyed off the diagnostic
            // focus / challenge — grounded to the real EAC gate
            // (PermissionsAutomaticActivityCapture). Declarative, serializable.
            includeWhen: { anyOf: [{ focus: ['sell', 'all'] }, { biggest_challenge: ['followup'] }] },
            description:
                "Let's connect your email and calendar — this is what lets " +
                'Salesforce automatically log your meetings and emails, so you ' +
                'never have to do it by hand.',
            skillName: 'enable-einstein-activity-capture',
            skillDirective: 'skill://enable_einstein_activity_capture',
            detectedContext: {
                title: 'Google Workspace',
                subtitle: 'cvega@viennebuena.com',
                iconName: 'utility:email',
                note:
                    'Since you use Google Workspace, I can connect your email & ' +
                    'calendar in one step — a few permissions, but it\'s painless. ✌️🙂',
            },
            ctaLabel: 'Connect Google Workspace',
            // EAC connect is re-sequenced (vault 17 Q5): the CTA launches an
            // EXTERNAL provider sign-in (a real Google OAuth cannot render inside
            // HXL — no modal tile, DOM-less surface, iframes blocked), THEN the
            // agent confirms and posts the native "sync settings" card. The
            // `connect` descriptor drives the external-hop beat + the sync card.
            connect: {
                provider: 'Google Workspace',
                account: 'cvega@viennebuena.com',
                iconUrl: 'images/icons/source/google-drive.svg',
                syncHeading: 'Default Company Sync Settings',
                // The reference's 4 EAC sync toggles — now on their own native
                // sync-settings card AFTER the external connect (the toggles ARE
                // HXL-renderable; the sign-in is not).
                toggles: [
                    { id: 'email-sync', label: 'Email Sync', note: 'Auto-log emails to Salesforce.', on: true },
                    { id: 'calendar-events', label: 'Calendar Events', note: 'Two-way sync for meetings and events.', on: true },
                    { id: 'contacts', label: 'Contacts', note: 'Automatically create and update contacts.', on: true },
                    { id: 'meetings', label: 'Meetings', note: 'Automatically record and analyze meetings.', on: true },
                ],
                saveLabel: 'Save Settings',
            },
            thinkingSteps: [
                { tier: 1, label: 'Finding the Activity Capture setup skill' },
                { tier: 2, label: 'Reading what Activity Capture needs' },
                { tier: 3, label: 'Checking email connection — found Google Workspace' },
                { tier: 3, label: 'Authorizing email & calendar access (Email Auth)', dependsOn: 'email-auth' },
                { tier: 3, label: 'Enabling Einstein Activity Capture in your org' },
            ],
            payoff: {
                type: 'agenda',
                title: 'This is what your day looks like today.',
                message:
                    'Productivity will soon be unleashed 🔓 — your emails and meetings ' +
                    'now sync automatically, no manual logging needed.',
                meetingsLabel: '10 meetings',
                // The reference's agenda list (verbatim titles + times).
                meetings: [
                    { title: 'Acme Co. Proposal Review', time: '8:30am – 10:30am', badge: 'New' },
                    { title: 'Demo call with MidMarket Solutions', time: '11:30am – 12:30pm', note: 'Review proposal details and align on next steps with the MidMarket team.' },
                    { title: 'Croissant & Co. Account Review', time: '11:30am – 12:30pm' },
                    { title: 'Croissant & Co. Connect', time: '11:30am – 12:30pm' },
                    { title: 'Proposal Review', time: '11:30am – 12:30pm' },
                ],
                advanceLabel: 'On to Step 5',
                unlocksNodeId: 'eci',
                // Genuine setup-execution → carries an attribution. (Phrasing
                // deliberately names the skill execution, not "A4S orchestration"
                // — the A4S-vs-direct-MCP question is under research; see vault 16.)
                source: 'Einstein Activity Capture enabled in your org · setup skill',
            },
        },
        // -- Step 4b: ECI (conditional, only when they run calls with a team) --
        // Kept as a sub-node of the "set up your goal" phase: valuable only if the
        // user has a team AND a sales focus (its original includeWhen). For a solo
        // or support/market user it's omitted entirely.
        {
            id: 'step-eci',
            kind: 'skill-directive',
            nodeId: 'eci',
            label: 'Turn on call insights',
            subtitle: 'Einstein Conversation Insights',
            badge: 'Setup',
            mode: '⚙️',
            includeWhen: { allOf: [{ focus: ['sell', 'all'] }, { team_size: { not: ['solo'] } }] },
            description:
                'Since your team runs sales calls, I can transcribe and analyze ' +
                'them automatically — surfacing next steps and key moments.',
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
                    'automatically. Here\'s a sample. 🎉',
                summary: {
                    callTitle: 'Discovery call — Vienne Buena',
                    durationLabel: '24 min',
                    nextSteps: ['Send pricing one-pager', 'Loop in the VP of Sales'],
                    mentions: ['Competitor: Northwind', 'Budget: Q4', 'Timeline: 6 weeks'],
                },
                // Setup execution (ECI enabled) + click-gate to the next step,
                // consistent with the other steps (was auto-advancing before).
                advanceLabel: 'On to Step 6',
                source: 'Einstein Conversation Insights enabled in your org · setup skill',
            },
        },
        // -- Step 5: Add your team (Slack role table → team payoff) ----------
        {
            id: 'step-add-team',
            kind: 'skill-directive',
            nodeId: 'add-team',
            label: 'Add your team',
            subtitle: 'Add your teammates',
            badge: 'Setup',
            mode: '⚙️',
            description:
                "Let's bring in the people who'll be using Salesforce alongside " +
                'you. I can pull your teammates from Slack to invite them.',
            skillName: 'invite-team-members',
            skillDirective: 'skill://invite_team_members',
            detectedContext: {
                title: 'Slack workspace detected',
                subtitle: 'Vienne Buena',
                iconName: 'utility:user',
                note:
                    'Below are 4 Slack contacts you can sync to your org. Based on ' +
                    'what I know about each, I took a guess at Sellers vs. Sales ' +
                    'Managers — change any of them as needed.',
            },
            ctaLabel: 'Add from Slack',
            // The reference's editable 4-row role table (verbatim names + roles).
            teamAccess: [
                'Shared pipeline (view + edit)',
                'Leads assigned to them',
                'Team activity feed',
                'Admin settings (just keep those)',
            ],
            teamRoster: [
                { name: 'Harry Boone', role: 'Seller', selected: true },
                { name: 'Lee Hao', role: 'Sales Manager', selected: true },
                { name: 'Lisa Zhang', role: 'Seller', selected: true },
                { name: 'Lisa Dawson', role: 'Sales Manager', selected: true },
            ],
            // Contact roles = Seller / Sales Manager only (crawl-verified). The
            // persona's own "Administrator" role is NOT a contact-role option in
            // the reference ("You (Admin)" is the current user, not an invitee).
            roleOptions: ['Seller', 'Sales Manager'],
            thinkingSteps: [
                { tier: 1, label: 'Finding the user-provisioning skill' },
                { tier: 2, label: 'Reading what inviting teammates needs' },
                { tier: 3, label: 'Pulling teammates from Slack' },
                { tier: 3, label: 'Sending invites' },
            ],
            payoff: {
                type: 'team',
                title: 'Boom 💥 4 teammates saved in Salesforce. Invites sent! 🎉',
                message:
                    'Your team will receive an email to join you. Once they accept, ' +
                    "they'll appear here as active members and can start working leads.",
                members: [
                    { name: 'Harry Boone', role: 'Seller' },
                    { name: 'Lee Hao', role: 'Sales Manager' },
                    { name: 'Lisa Zhang', role: 'Seller' },
                    { name: 'Lisa Dawson', role: 'Sales Manager' },
                ],
                advanceLabel: 'See what I\'ve done so far',
                source: 'Teammates provisioned in your org · setup skill',
            },
        },
    ],
};

// ===========================================================================
// PLAY 3 — build-sales-pipeline (a tiny stub). Demonstrates define-once /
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

const PLAYS = [COLD_START_ADOPTION, COLD_START_EAC_ECI, BUILD_SALES_PIPELINE];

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
