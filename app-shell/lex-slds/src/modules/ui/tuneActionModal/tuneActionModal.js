import { api } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * tune-action-modal — full "Tune Email Quality"–style overlay opened
 * from an action card in the workmode right rail. Extends
 * `lightning/modal` (AGENTS.md rule).
 *
 * Opened imperatively from workmodeView:
 *   const result = await TuneActionModal.open({
 *       size: 'large',
 *       label: 'Update persona guidelines',
 *       actionBody: '(action card body)',
 *       ctaLabel: 'Save and Update',
 *       totalCount: 47
 *   });
 *   if (result === 'save') { … mark action completed … }
 *
 * The right-side Preview Panel shows a paginated **before / after**
 * comparison across `totalCount` synthetic conversations. Each
 * conversation carries a hand-diffed paragraph list (kind: 'keep' |
 * 'removed' | 'added') — the "before" view renders keep + removed
 * (strikethrough), the "after" view renders keep + added (green
 * highlight) so the delta reads at a glance.
 */

// The agent contexts the global header can select, so the field names the
// same agent the page is scoped to rather than an unrelated rep persona.
const AGENT_OPTIONS = [
    { label: 'Buyer Engagement Agent',  value: 'buyer-engagement-agent' },
    { label: 'Lead Nurturing Agent',    value: 'lead-nurturing-agent' },
    { label: 'Autopilot AE',            value: 'prospecting-agent' },
    { label: 'Deal Management Agent',   value: 'deal-management-agent' }
];
const TONE_OPTIONS = [
    { label: 'Casual',      value: 'casual' },
    { label: 'Formal',      value: 'formal' },
    { label: 'Friendly',    value: 'friendly' },
    { label: 'Professional',value: 'professional' }
];
const SEGMENT_OPTIONS = [
    { label: 'Initial Outreach', value: 'initial_outreach' },
    { label: 'Follow-up',        value: 'follow_up' },
    { label: 'Renewal',          value: 'renewal' },
    { label: 'Cold Reengage',    value: 'cold_reengage' }
];

// Sentence-level diff data — each paragraph is an array of `spans`
// where each span carries a kind:
//   'keep'    — appears in both Before + After, no styling
//   'removed' — appears only in Before, struck through
//   'added'   — appears only in After, highlighted
// The rest of the paragraph reads the same either way, so the reader
// sees only the specific sentence(s) that changed rather than a wall of
// deletions and insertions.
// "New template" previews — Before shows the plain templated response
// the agent would send WITHOUT the current tuning instructions applied.
// After shows the same template with tuning applied. Same span-based
// shape as PREVIEW_POOL so the Before/After/Diff toggle works
// identically across both source modes.
const TEMPLATE_POOL = [
    {
        subject: 'Quick intro from Cyberdine Sys',
        from: 'aria@cyberdinesys.com',
        to: 'newlead@prospect.com',
        paragraphs: [
            { spans: [{ kind: 'keep', text: 'Hi {{first_name}},' }] },
            { spans: [
                { kind: 'removed', text: 'I hope this email finds you well. I wanted to reach out and introduce Cyberdine Sys as a potential partner for your cloud infrastructure needs.' },
                { kind: 'added',   text: 'Skimmed your team\'s latest quarterly on plant automation — the throughput target you called out (2x by Q4) is the same wall we\'ve helped four chemicals ops teams get past in the last 18 months.' }
            ]},
            { spans: [
                { kind: 'keep', text: 'Attached is a two-page rollout doc with the specific latency + cost numbers from the closest reference customer.' }
            ]},
            { spans: [
                { kind: 'removed', text: 'Please let me know if you\'d like to schedule a call to discuss further.' },
                { kind: 'added',   text: 'Would a 15-minute walk-through next Tuesday or Thursday work?' }
            ]},
            { spans: [{ kind: 'keep', text: 'Best,\nAria — Cyberdine Sys' }] }
        ]
    },
    {
        subject: 'Following up on your evaluation criteria',
        from: 'aria@cyberdinesys.com',
        to: 'newlead@prospect.com',
        paragraphs: [
            { spans: [{ kind: 'keep', text: 'Hi {{first_name}},' }] },
            { spans: [
                { kind: 'keep',    text: 'Following up on the three evaluation criteria you shared: (1) SOC 2 Type II, (2) EU data residency, and (3) sub-100ms P95 latency at 10K RPS. ' },
                { kind: 'removed', text: 'I\'ve attached some information about our platform for your review.' },
                { kind: 'added',   text: 'Attached is a one-pager that maps each to the corresponding module in our stack, with the customer references we can put you in touch with on request.' }
            ]},
            { spans: [
                { kind: 'removed', text: 'Let me know if you have any questions.' },
                { kind: 'added',   text: 'Happy to send the security packet as well if useful — reply "y" and I\'ll route it over.' }
            ]},
            { spans: [{ kind: 'keep', text: 'Best,\nAria' }] }
        ]
    },
    {
        subject: 'Two options based on your rollout scope',
        from: 'aria@cyberdinesys.com',
        to: 'newlead@prospect.com',
        paragraphs: [
            { spans: [{ kind: 'keep', text: 'Hi {{first_name}},' }] },
            { spans: [
                { kind: 'keep',    text: 'Given the 12-user pilot scope you described, ' },
                { kind: 'removed', text: 'I\'d recommend our Enterprise tier which fits most teams your size.' },
                { kind: 'added',   text: 'here are the two most-relevant tier options — pricing routed via our licensing team so the numbers are current:' }
            ]},
            { spans: [
                { kind: 'added',   text: '• Growth tier: US-only, single region, standard support.\n• Enterprise tier: multi-region including EU, audit-log export, priority support.' }
            ]},
            { spans: [
                { kind: 'removed', text: 'Let me know if you\'d like to move forward.' },
                { kind: 'added',   text: 'Reply with the tier you\'d like to move forward with and I\'ll send the paperwork within one business day.' }
            ]},
            { spans: [{ kind: 'keep', text: 'Best,\nAria' }] }
        ]
    }
];

const PREVIEW_POOL = [
    {
        subject: 'Tom, Let\'s Explore a Partnership with Cyberdine Sys!',
        from: 'fry@wilikihanatest.com',
        to: 'tbrown@salesforce.com',
        paragraphs: [
            { spans: [
                { kind: 'keep', text: 'Hi Tom,' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'We\'re excited about the potential to collaborate with Salesforce in the chemicals industry. ' },
                { kind: 'removed', text: 'At Cyberdine Sys, we believe our advanced cloud computing technology could be a great asset to your operations.' },
                { kind: 'added',   text: 'Skimmed your recent post on plant-scale ML rollouts — we help teams like yours cut model-inference latency 40%, and I have two chemicals references who saw material savings within the first quarter.' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'As Cyberdine Sys\'s Digital Agent, I\'m Michael, and we are keen to understand how we can support your goals and enhance your technological capabilities.' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'Attached is our two-page rollout brief with three Salesforce-relevant demos. ' },
                { kind: 'removed', text: 'Could we schedule a time to discuss how Cyberdine Sys can assist Salesforce? We look forward to your response.' },
                { kind: 'added',   text: 'Would Tuesday 2pm ET or Thursday 10am ET work for a 15-minute walk-through? I\'ll block whichever you pick.' }
            ]},
            { spans: [
                { kind: 'keep', text: 'Best,\nAria — Cyberdine Sys' }
            ]}
        ]
    },
    {
        subject: 'Judy — a targeted follow-up on your ML pipeline question',
        from: 'aria@cyberdinesys.com',
        to: 'jchen@salesforce.com',
        paragraphs: [
            { spans: [
                { kind: 'keep', text: 'Hi Judy,' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'Following up on our chat last week. ' },
                { kind: 'removed', text: 'I wanted to share a brief proposal outlining how we can help your team scale operations.' },
                { kind: 'added',   text: 'Attached is the two-page rollout doc I promised, with the specific throughput numbers we hit for the closest reference customer (a fintech running Salesforce Data Cloud).' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'A couple of quick notes on the batch-inference queue you brought up: the P95 latency we quoted is measured at 10K RPS with the default caching layer, and it drops another 18% if you enable the tier-2 pool.' }
            ]},
            { spans: [
                { kind: 'removed', text: 'Let me know a time that works for a follow-up call in the next two weeks.' },
                { kind: 'added',   text: 'I blocked next Wednesday 3pm ET on my calendar — reply "y" and I\'ll send the invite, or suggest an alternate.' }
            ]},
            { spans: [
                { kind: 'keep', text: 'Best,\nAria' }
            ]}
        ]
    },
    {
        subject: 'Marcus — pricing tier recommendation for your seat count',
        from: 'aria@cyberdinesys.com',
        to: 'marcus.lee@salesforce.com',
        paragraphs: [
            { spans: [
                { kind: 'keep', text: 'Hi Marcus,' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'Great chatting yesterday about your team\'s analytics needs. ' },
                { kind: 'removed', text: 'Based on your team size, I think the Enterprise tier at $40 per seat per month would be a great fit.' },
                { kind: 'added',   text: 'I\'m routing pricing to our licensing team so you get the current tier structure directly — I don\'t want to quote from memory and risk being off.' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'In the meantime, here\'s the analytics feature matrix so you can validate the fit. The two capabilities you asked about (multi-region and audit log export) are in the top block.' }
            ]},
            { spans: [
                { kind: 'removed', text: 'Let me know if you\'d like to move forward with a trial.' },
                { kind: 'added',   text: 'Expect the licensing note within one business day, and happy to set up a trial once we\'ve confirmed the tier.' }
            ]},
            { spans: [
                { kind: 'keep', text: 'Best,\nAria' }
            ]}
        ]
    },
    {
        subject: 'Priya — quick sanity-check on scope before pricing',
        from: 'aria@cyberdinesys.com',
        to: 'priya.shah@salesforce.com',
        paragraphs: [
            { spans: [
                { kind: 'keep', text: 'Hi Priya,' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'Thanks for making time to chat yesterday. ' },
                { kind: 'removed', text: 'I\'ll send over a proposal shortly with all the details.' },
                { kind: 'added',   text: 'Before I put pricing together, one clarifying question so the proposal actually matches your rollout: is the projected 12-user footprint US-only, or do you also need EU data residency?' }
            ]},
            { spans: [
                { kind: 'keep',    text: 'That single answer changes which tier we\'d recommend and roughly a 22% delta on the annual number, so it\'s worth confirming up front.' }
            ]},
            { spans: [
                { kind: 'removed', text: 'Please let me know if you have any questions in the meantime.' },
                { kind: 'added',   text: 'Happy to send both options side-by-side if that\'s easier than picking one.' }
            ]},
            { spans: [
                { kind: 'keep', text: 'Best,\nAria' }
            ]}
        ]
    }
];

export default class TuneActionModal extends LightningModal {
    @api actionSubtitle =
        'Improve the agent\'s email quality by providing more information.';
    @api actionBody = '';
    @api ctaLabel = 'Save and Update';
    /** Agent selected in the global header, e.g. 'Buyer Engagement Agent'. */
    @api agentLabel = '';
    @api totalCount = 47;

    // ── Form state ─────────────────────────────────────────────────
    _agent = AGENT_OPTIONS[0].value;
    _tone = 'casual';
    _instructions = '';
    _applyToAll = true;
    _segment = 'initial_outreach';

    // ── Preview state ──────────────────────────────────────────────
    // Which SOURCE the preview panel is showing.
    //   'previous' — cycle through the N historical conversations for
    //                this signal, with a before/after/diff toggle so
    //                the reviewer sees the tuning delta.
    //   'template' — start fresh: show a template email generated by
    //                the current tuning instructions (mocked here via
    //                TEMPLATE_POOL). The Generate Preview button
    //                actually cycles the template variant.
    _previewSource = 'previous'; // 'previous' | 'template'
    _previewIndex = 0;    // cursor into PREVIEW_POOL / totalCount
    _templateIndex = 0;   // cursor into TEMPLATE_POOL
    _viewMode = 'diff';   // 'before' | 'after' | 'diff'

    connectedCallback() {
        this._instructions =
            this.actionBody ||
            'Include descriptions of our best selling products and solutions and try to schedule a meeting to go through our newest demo.';
        const match = AGENT_OPTIONS.find((o) => o.label === this.agentLabel);
        if (match) this._agent = match.value;
        else if (this.agentLabel) this._agent = this.agentLabel;
    }

    /** Known agents, plus whatever the header passed if it is not one of
     * them (an "All Agents" scope, or an agent added later). */
    get agentOptions() {
        const known = AGENT_OPTIONS.some((o) => o.label === this.agentLabel);
        if (!this.agentLabel || known) return AGENT_OPTIONS;
        return [{ label: this.agentLabel, value: this.agentLabel }, ...AGENT_OPTIONS];
    }
    get toneOptions()    { return TONE_OPTIONS; }
    get segmentOptions() { return SEGMENT_OPTIONS; }

    get agentValue()        { return this._agent; }
    get toneValue()         { return this._tone; }
    get instructionsValue() { return this._instructions; }
    get applyToAllChecked() { return this._applyToAll; }
    get segmentValue()      { return this._segment; }

    // ── Preview getters ────────────────────────────────────────────

    get isPreviousSource() { return this._previewSource === 'previous'; }
    get isTemplateSource() { return this._previewSource === 'template'; }

    get previousSrcBtnClass() {
        return this.isPreviousSource
            ? 'tam-preview__source-btn tam-preview__source-btn_active'
            : 'tam-preview__source-btn';
    }
    get templateSrcBtnClass() {
        return this.isTemplateSource
            ? 'tam-preview__source-btn tam-preview__source-btn_active'
            : 'tam-preview__source-btn';
    }

    get currentPreview() {
        // Both source modes use span-based paragraphs — Previous pulls
        // from PREVIEW_POOL, Template pulls from TEMPLATE_POOL. Both
        // then flow through the same Before/After/Diff filter below.
        const raw = this.isTemplateSource
            ? TEMPLATE_POOL[this._templateIndex % TEMPLATE_POOL.length]
            : PREVIEW_POOL[this._previewIndex % PREVIEW_POOL.length];
        const mode = this._viewMode; // 'before' | 'after' | 'diff'
        // Diff view keeps ALL spans (keep + removed + added) so the
        // paragraph shows both strikethrough (removed) and green
        // highlight (added) inline. Before/After views filter one out.
        const keepSpan = (s) => {
            if (s.kind === 'keep') return true;
            if (mode === 'diff') return true;
            if (mode === 'before') return s.kind === 'removed';
            return s.kind === 'added';
        };
        const paragraphs = raw.paragraphs
            .map((p, i) => {
                const spans = (p.spans || [])
                    .filter(keepSpan)
                    .map((s, j) => {
                        let cls = 'tam-preview__span';
                        if (s.kind === 'removed') {
                            cls += ' tam-preview__span_removed';
                        } else if (s.kind === 'added') {
                            cls += ' tam-preview__span_added';
                        }
                        return { ...s, key: `s-${j}`, cls };
                    });
                return { key: `p-${i}`, spans };
            })
            .filter((p) => p.spans.length > 0);
        return { ...raw, paragraphs };
    }

    get previewPaginationLabel() {
        return `${this._previewIndex + 1} of ${this.totalCount}`;
    }
    get isPreviewFirst() { return this._previewIndex <= 0; }
    get isPreviewLast()  { return this._previewIndex >= this.totalCount - 1; }

    get isBeforeView() { return this._viewMode === 'before'; }
    get isAfterView()  { return this._viewMode === 'after'; }
    get isDiffView()   { return this._viewMode === 'diff'; }
    get beforeBtnClass() {
        return this.isBeforeView
            ? 'tam-preview__toggle-btn tam-preview__toggle-btn_active'
            : 'tam-preview__toggle-btn';
    }
    get afterBtnClass() {
        return this.isAfterView
            ? 'tam-preview__toggle-btn tam-preview__toggle-btn_active'
            : 'tam-preview__toggle-btn';
    }
    get diffBtnClass() {
        return this.isDiffView
            ? 'tam-preview__toggle-btn tam-preview__toggle-btn_active'
            : 'tam-preview__toggle-btn';
    }

    // ── Change handlers ────────────────────────────────────────────
    handleAgentChange(event)        { this._agent = event.detail.value; }
    handleToneChange(event)         { this._tone = event.detail.value; }
    handleInstructionsChange(event) { this._instructions = event.target.value; }
    handleApplyToAllChange(event)   { this._applyToAll = event.target.checked; }
    handleSegmentChange(event)      { this._segment = event.detail.value; }
    handlePreviewPrev() { if (this._previewIndex > 0) this._previewIndex -= 1; }
    handlePreviewNext() {
        if (this._previewIndex < this.totalCount - 1) this._previewIndex += 1;
    }
    handleShowBefore() { this._viewMode = 'before'; }
    handleShowAfter()  { this._viewMode = 'after'; }
    handleShowDiff()   { this._viewMode = 'diff'; }
    handleUsePreviousSource() { this._previewSource = 'previous'; }
    handleUseTemplateSource() { this._previewSource = 'template'; }

    // ── Footer + preview button ────────────────────────────────────
    handleCancel() { this.close(null); }
    handleSave()   { this.close('save'); }
    /** Cycles through TEMPLATE_POOL — in the real flow this would ping
     * the LLM with the current tuning instructions and replace the
     * rendered template. Only meaningful in "New template" source
     * mode; the button is hidden in "Previous conversations" source. */
    handleGeneratePreview() {
        this._templateIndex =
            (this._templateIndex + 1) % TEMPLATE_POOL.length;
    }
}
