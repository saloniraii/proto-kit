/**
 * coworkerFeasibility — the per-component HXL-renderability + primitive registry
 * that drives the in-UI "feasibility" badges (behind the global show-feasibility
 * toggle, off by default). Verbatim from the codesearch-grounded, adversarially
 * verified catalogue (vault 14-component-renderability-catalogue) + the primitive
 * grounding (vault 13).
 *
 * TWO INDEPENDENT AXES per component:
 *  - render: how Coworker's HXL/AXL renderer would draw it —
 *      'native' | 'native-beta' | 'needs-extension' | 'needs-new-uem-type'
 *  - maturity: the backing primitive's product maturity —
 *      'shipping' | 'shipping-gated' | 'proposed' | 'roadmap' | null
 * A component can be feature-GA yet not-renderable, or renderable yet gated.
 *
 * PURE DATA. No imports, no DOM.
 */

// render verdict → { label, tone }. tone drives the pill color class.
const RENDER_META = Object.freeze({
    'native': { label: 'HXL-native', tone: 'ok' },
    'native-beta': { label: 'HXL-native (BETA)', tone: 'beta' },
    'needs-extension': { label: 'Needs renderer extension', tone: 'warn' },
    'needs-new-uem-type': { label: 'Needs new AAC UEM type', tone: 'ext' },
});

// componentKey → catalogue entry.
const REGISTRY = Object.freeze({
    goalCard: {
        render: 'needs-extension',
        note: 'Static card is HXL-native (tile/card + tile/icon + tile/text). The SELECTABLE behavior has no tile affordance on 262 (tile/card is presentational-only) — needs a renderer/component extension.',
        primitive: 'tile/card (EMU mosaic) + card-action work in flight',
    },
    diagnostic: {
        render: 'native-beta',
        note: 'Composes from native tiles (Card/Text/Button). The whole tile family is BETA-gated (minApiVersion 67) on p4/262-patch.',
        primitive: 'Agent Script deterministic branching (shipping)',
    },
    contextCallout: {
        render: 'native-beta',
        maturity: 'proposed',
        note: 'tile/callout exists (native, minApiVersion 67). The user-context store behind headless MCP is a proposed composition (Data Cloud Knowledge Graph + AIP-321).',
        primitive: 'Data Cloud KG + hosted MCP (AIP-321) — proposed composition',
    },
    planStepper: {
        render: 'native',
        note: 'Composes from native GA tiles: Card + List + ListItem + Text + Button. No stepper tile needed.',
        primitive: 'Agent Script planning subagent (shipping)',
    },
    toolRowBatch: {
        render: 'native',
        note: 'Mirrors the real GA SentOS components sentos_results/toolMessage + toolBatch. All tiles GA (non-BETA).',
        primitive: 'sentos_results/toolMessage+toolBatch (shipping)',
    },
    chartCard: {
        render: 'needs-new-uem-type',
        maturity: 'roadmap',
        note: 'No tile/chart exists. An inline chart/SVG viz needs a NEW AAC UEM block type + a tile LWC. Separately feature-gated (PulseOnMonarch, off).',
        primitive: 'analytics insightsVisualization (gated + not-yet-renderable)',
    },
    recordDraftCard: {
        render: 'needs-new-uem-type',
        maturity: 'shipping-gated',
        note: 'Real SentOS sentos_results/recordDraftCard exists but is a bespoke LWC, not a Mosaic tile — needs a new UEM type "recordDraft" + tile LWC to render via HXL. Feature-gated (enableAgenticActionsPoc, off).',
        primitive: 'sentos_results/recordDraftCard (gated) + new UEM type',
    },
    promptMenu: {
        render: 'needs-new-uem-type',
        note: "SentOS's own chatLandingPage menu uses Lightning Base Components, not tiles. A native HXL menu needs a new AAC UEM block type (Menu/Popover) + tile LWC.",
        primitive: 'LBC lightning-button-menu (not tile-renderable)',
    },
    // --- Downstream adoption-arc beats (round 7 / vault 15). ---
    recommendationCard: {
        render: 'native',
        note: 'Composes from native GA tiles: Card + Text + List (What/Why/Path) + Buttons. No new tile needed.',
        primitive: 'Agent Script planning subagent proposes the plan (shipping)',
    },
    glossaryCards: {
        render: 'native',
        note: 'Key-term cards compose from native GA tiles: Card + Icon + Text in a grid. No new tile needed.',
        primitive: 'Guided-content payoff after the tour (adoption content, shipping)',
    },
    demoRecap: {
        render: 'native',
        maturity: 'proposed',
        note: 'The recap card is native (Card + List + Text). The embedded product DEMO itself (Arcade iframe in the reference) has no video/iframe tile — that surface would need a new AAC UEM type; here we render only the native recap.',
        primitive: 'Guided demo (Pathways/IAG family) — recap native, demo embed proposed',
    },
    coachmarkChecklist: {
        render: 'needs-extension',
        maturity: 'proposed',
        note: 'The reference takes over the host app with coach-mark spotlights over a live Lightning list — HXL has no spotlight/coach-mark-over-host-app affordance. Our in-well ticking-checklist ANALOG is native (Card/List/Icon), but the real interactive walkthrough needs a renderer extension.',
        primitive: 'In-app guided walkthrough (Pathways coach-marks) — proposed for Coworker',
    },
    agendaCard: {
        render: 'native',
        maturity: 'shipping-gated',
        note: 'The agenda list composes from native GA tiles (Card + List + ListItem + Text + Button). The connect/sync-settings toggles are native (BETA) tile/switch. Backed by Einstein Activity Capture — shipping, org-gated (PermissionsAutomaticActivityCapture).',
        primitive: 'platformSkills__executeAiAgentSkillTool → EAC (shipping-gated)',
    },
    teamRoster: {
        render: 'native-beta',
        maturity: 'proposed',
        note: 'The editable role table composes from native tiles + form inputs (tile/select or tile/radio + tile/checkbox), which are BETA (minApiVersion 67). No shipping Slack-import setup skill — the provisioning + Slack source are proposed.',
        primitive: 'User-provisioning via executeAiAgentSkillTool + Slack source (proposed)',
    },
    whatNextCards: {
        render: 'needs-extension',
        note: 'Same as goalCard: the static what-next cards are HXL-native (Card + Icon + Text), but the SELECTABLE choice-card behavior has no tile affordance on 262 — needs a renderer/component extension.',
        primitive: 'Next-best-action recommendations (Coworker recommendations primitive)',
    },
});

/** The feasibility entry for a component key, decorated with render label/tone. */
export function getFeasibility(key) {
    const entry = REGISTRY[key];
    if (!entry) return null;
    const meta = RENDER_META[entry.render] || { label: entry.render, tone: 'ok' };
    return {
        key,
        render: entry.render,
        renderLabel: meta.label,
        tone: meta.tone,
        maturity: entry.maturity || null,
        note: entry.note || '',
        primitive: entry.primitive || '',
    };
}
