/**
 * coworkerFeasibility — the per-component grounding registry that drives the
 * in-UI "feasibility" badges (behind the global show-feasibility toggle, off by
 * default). Re-grounded 2026-07-03 against the AUTHORITATIVE live sources:
 * the HXL Playground (uem-playground-24688f367139.herokuapp.com — the per-channel
 * component roster + maturity) + the CAP emit contract (Agentic-Setup/cap
 * findings/37). See [[16-hxl-authoritative-catalogue]]. Supersedes the 262-era
 * 8-key-map badges (vault 14) where they conflict.
 *
 * TWO ORTHOGONAL AXES per component, each a badge with a plain-language blurb:
 *
 *  A. RENDER — can Coworker's HXL renderer draw it today, and how mature is the tile?
 *     'native'             — renders today via GA tiles.
 *     'native-beta'        — composes from real tiles that are BETA on ACC
 *                            (reviewed/approved; backwards-compatible).
 *     'native-dev-preview' — uses a Dev Preview tile (Card/Container/Switch) —
 *                            checked in, may get breaking changes.
 *     'needs-new-uem-type' — no HXL component exists; requires authoring a new
 *                            AAC UEM block type + a tile LWC to render it.
 *
 *  B. PROVENANCE — does the underlying feature/component actually exist yet?
 *     'shipping'        — the backing capability ships today.
 *     'shipping-gated'  — built + in the codebase, gated OFF by a flag — so we can
 *                         show a real PREVIEW form of it.
 *     'committed'       — on the roadmap / committed to be built (per grounding) —
 *                         showable as a preview of the intended form.
 *     'proposed'        — our composition; real parts, but not a committed feature.
 *
 * A component can be renderable-today yet feature-gated, or feature-GA yet
 * not-renderable. The two axes are reported independently.
 *
 * PURE DATA. No imports, no DOM.
 */

// RENDER axis → { label, tone, blurb }. tone drives the pill color class.
const RENDER_META = Object.freeze({
    'native': {
        label: 'HXL-native',
        tone: 'ok',
        blurb: 'Renders today in Coworker via generally-available HXL tiles — no renderer work needed.',
    },
    'native-beta': {
        label: 'HXL-native (Beta)',
        tone: 'beta',
        blurb: 'Composes from real HXL tiles that are Beta on the ACC (Coworker) channel — reviewed and approved, backwards-compatible. Renderable now; the tiles are still maturing.',
    },
    'native-dev-preview': {
        label: 'HXL-native (Dev Preview)',
        tone: 'beta',
        blurb: 'Uses an HXL tile that is Dev Preview on ACC (e.g. Card / Container / Switch) — checked in and usable, but may receive breaking changes. Renderable now; depend on it with care.',
    },
    'needs-new-uem-type': {
        label: 'Needs new AAC UEM type',
        tone: 'ext',
        blurb: 'No HXL component exists for this yet. Coworker would need a new AAC UEM block type + a tile LWC to render it natively; today it falls back to plain text.',
    },
});

// PROVENANCE axis → { label, blurb }.
const PROVENANCE_META = Object.freeze({
    'shipping': {
        label: 'Shipping',
        blurb: 'The backing capability ships today.',
    },
    'shipping-gated': {
        label: 'Shipping · gated',
        blurb: 'Built and present in the codebase, but gated off by a flag — so this is a real preview of shipped-but-disabled functionality.',
    },
    'committed': {
        label: 'Committed',
        blurb: 'On the roadmap / committed to be built (per grounding) — shown here as a preview of the intended form.',
    },
    'proposed': {
        label: 'Proposed',
        blurb: 'A composition of real primitives that is not itself a committed feature — the honest "this is where we\'d take it" marker.',
    },
});

// componentKey → { render, provenance, note, primitive }.
// note = the specific grounding detail; primitive = the backing Agentforce primitive.
const REGISTRY = Object.freeze({
    recommendationCard: {
        render: 'native-dev-preview',
        provenance: 'shipping',
        note: 'Card (Dev Preview) + Text + Button (Beta). The plan proposal is a normal agent turn.',
        primitive: 'Agent Script planning subagent proposes the plan (shipping)',
    },
    goalCard: {
        render: 'native-dev-preview',
        provenance: 'committed',
        note: 'Visual shell is native (Card + Icon + Text). The SELECTABLE choice-card behavior has no tile affordance today (tile/card is presentational on ACC); card actions are in-flight ("Fire & forget actions", roadmap 262.16+).',
        primitive: 'tile/card + roadmap card-action work',
    },
    diagnostic: {
        render: 'native-beta',
        provenance: 'shipping',
        note: 'Composes from Card + Text + Button (or Radio) — all Beta on ACC. Branching interview is native Agent Script.',
        primitive: 'Agent Script deterministic branching (shipping)',
    },
    contextCallout: {
        render: 'native-beta',
        provenance: 'proposed',
        note: 'Callout tile exists (Beta). The user-context store behind headless MCP is a proposed composition (Data Cloud Knowledge Graph + hosted MCP / AIP-321).',
        primitive: 'Data Cloud KG + hosted MCP (AIP-321) — proposed composition',
    },
    planStepper: {
        render: 'native-beta',
        provenance: 'shipping',
        note: 'Composes from Card + List + ListItem + Text + Button (Beta). A Progress tile (Beta) can render the step counter; there is no dedicated interactive-stepper tile, but the plan list composes natively.',
        primitive: 'Agent Script planning subagent (shipping)',
    },
    glossaryCards: {
        render: 'native-beta',
        provenance: 'shipping',
        note: 'Card + Icon + Text in a grid — all Beta on ACC.',
        primitive: 'Guided-content payoff after the tour (adoption content)',
    },
    demoRecap: {
        render: 'native-beta',
        provenance: 'committed',
        note: 'The recap card is native (List + Text, Beta). The embedded product DEMO itself (a video/Arcade iframe) has no media-embed tile — that surface is committed guided-content, shown here as the recap.',
        primitive: 'Guided demo (Pathways/IAG family)',
    },
    coachmarkChecklist: {
        render: 'needs-new-uem-type',
        provenance: 'committed',
        note: 'No spotlight / coach-mark-over-host-app component exists in HXL. Our in-well ticking-checklist analog is native, but the real interactive in-app walkthrough is committed guidance tech (Pathways), not an HXL widget.',
        primitive: 'In-app guided walkthrough (Pathways coach-marks)',
    },
    agendaCard: {
        render: 'native-beta',
        provenance: 'shipping-gated',
        note: 'Card + List + ListItem + Text + Button (Beta); the connect/sync toggles use Switch (Dev Preview). No dedicated timeline tile, but the agenda list composes natively. Backed by Einstein Activity Capture — shipping, org-gated.',
        primitive: 'platformSkills__executeAiAgentSkillTool → EAC (shipping-gated)',
    },
    teamRoster: {
        render: 'native-beta',
        provenance: 'proposed',
        note: 'Table + Select + Checkbox + Button — all real HXL tiles, Beta on ACC. Provisioning + the Slack contact source are a proposed composition (no shipping Slack-import setup skill).',
        primitive: 'User-provisioning via executeAiAgentSkillTool + Slack source (proposed)',
    },
    whatNextCards: {
        render: 'native-dev-preview',
        provenance: 'shipping',
        note: 'Card (Dev Preview) + Icon + Text + Button — renderable now. The selectable choice-card behavior shares goalCard’s roadmap card-action gap.',
        primitive: 'Next-best-action recommendations (Coworker recommendations primitive)',
    },
    toolRowBatch: {
        render: 'native',
        provenance: 'shipping',
        note: 'Mirrors the shipping SentOS components sentos_results/toolMessage + toolBatch (GA).',
        primitive: 'sentos_results/toolMessage + toolBatch (shipping)',
    },
    chartCard: {
        render: 'needs-new-uem-type',
        provenance: 'shipping-gated',
        note: 'No chart / metric-visualization tile exists in HXL — an inline chart needs a new AAC UEM block type + tile LWC. Separately, the analytics feature is gated (PulseOnMonarch, off).',
        primitive: 'analytics insightsVisualization (gated) + new UEM type',
    },
    recordDraftCard: {
        render: 'needs-new-uem-type',
        provenance: 'shipping-gated',
        note: 'The real sentos_results/recordDraftCard exists but is a bespoke LWC, not an HXL tile — rendering it via HXL needs a new UEM type + tile. Feature-gated (enableAgenticActionsPoc, off).',
        primitive: 'sentos_results/recordDraftCard (gated) + new UEM type',
    },
    promptMenu: {
        render: 'needs-new-uem-type',
        provenance: 'shipping',
        note: 'No Menu / Popover component in the HXL roster. SentOS’s own landing menu uses Lightning Base Components, not tiles; a native HXL menu needs a new AAC UEM type.',
        primitive: 'LBC lightning-button-menu (not tile-renderable)',
    },
    mediaPreview: {
        render: 'native-beta',
        provenance: 'shipping',
        note: 'The Arcade tour/demo plays externally (no media/video/iframe tile in HXL; iframes blocked; Mosaic Function is DOM-less). "Watch the tour" is a NAVIGATION action, so per SLDS (Buttons: "for navigation use links") and frontend-design (no non-actionable false affordances) it renders as an HXL tile/link (Beta on ACC, 262-patch) — a plain text link, not a decorative poster (a display-only tile/image mimicking a video player would signal an action it cannot perform). New-tab is host-decided (no target/external prop on 262 tile/link); a button that fires the open-URL is ACC roadmap ("fire-and-forget", not shipped). The mosaic Adaptive-Cards media sample DOES pair a poster with the link, but its own lostFidelity flags "inline playback / play button overlay" — we drop the poster to avoid the false affordance.',
        primitive: 'tile/link href (ACC beta) → external Arcade; the mosaic AC-media sample is the "no media tile → external link" precedent',
    },
});

/**
 * The feasibility entry for a component key, decorated with both axes' labels,
 * tones, and plain-language blurbs. Returns null for an unknown key.
 */
export function getFeasibility(key) {
    const entry = REGISTRY[key];
    if (!entry) return null;
    const render = RENDER_META[entry.render] || { label: entry.render, tone: 'ok', blurb: '' };
    const provenance = PROVENANCE_META[entry.provenance] || null;

    // A single tooltip blurb explaining BOTH badges + the specific grounding.
    const tipParts = [`${render.label}: ${render.blurb}`];
    if (provenance) tipParts.push(`${provenance.label}: ${provenance.blurb}`);
    if (entry.note) tipParts.push(entry.note);
    if (entry.primitive) tipParts.push(`Primitive: ${entry.primitive}`);

    return {
        key,
        // Render axis (primary pill).
        render: entry.render,
        renderLabel: render.label,
        renderBlurb: render.blurb,
        tone: render.tone,
        // Provenance axis (secondary chip). `maturity`/`maturityLabel` kept as the
        // field names the badge template already reads, now carrying provenance.
        maturity: entry.provenance || null,
        maturityLabel: provenance ? provenance.label : '',
        maturityBlurb: provenance ? provenance.blurb : '',
        note: entry.note || '',
        primitive: entry.primitive || '',
        tooltip: tipParts.filter(Boolean).join('\n\n'),
    };
}

export { RENDER_META, PROVENANCE_META };
