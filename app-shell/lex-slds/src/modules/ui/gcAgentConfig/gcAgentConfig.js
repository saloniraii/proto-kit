import { LightningElement } from 'lwc';

/**
 * Agent Configuration wizard container.
 *
 * Renders the vertical stepper (ui-gc-agent-stepper) on the left and the
 * active step's body component on the right. The active step is driven by
 * a `step` URL query param so any step is deep-linkable (e.g.
 * `/sales/agent-config?step=qualification`).
 *
 * Individual step components live under src/modules/ui/gcStep<X> and are
 * intentionally kept as separate modules (per the "each step is its own
 * module" ask). This container owns nav state only; it does not know the
 * shape of any step's form.
 */

const STEPS = [
    {
        id: 'messaging', label: 'Messaging & Positioning',
        description: 'Shape tone, value props, and how your agent represents your brand in conversations.',
    },
    {
        id: 'knowledge', label: 'Knowledge & Data',
        description: 'Define which data sources and rules the agent uses to decide who to engage.',
    },
    {
        id: 'channels', label: 'Channel Settings',
        description: 'Configure how your agent shows up on each outbound channel.',
    },
    {
        id: 'inbound', label: 'Inbound Lead Capturing',
        description: 'Configure how inbound interest is captured, attributed, and written to Salesforce.',
    },
    {
        id: 'qualification', label: 'Qualification Settings',
        description: 'Teach your agent who is a good-fit customer and how to confirm interest.',
    },
    {
        id: 'handoff', label: 'Sales Handoff',
        description: 'Decide when and how qualified engagement is passed from the agent to your sales team.',
    },
    {
        id: 'outbound', label: 'Outbound Lead Nurturing',
        description: 'Set the cadence and channel priority for reaching prospects who are not yet sales-ready.',
    },
    {
        id: 'review', label: 'Review and Activate',
        description: 'Review your configuration and activate the agent when you\'re ready to go live.',
    },
];

const DEFAULT_STEP = 'messaging';
const STORAGE_KEY = 'gcAgentConfigStep';
const COLLAPSED_KEY = 'gcAgentConfigNavCollapsed';

function readSearch() {
    try {
        const raw = window.location.search
            || (window.location.hash.includes('?')
                ? '?' + window.location.hash.split('?').slice(1).join('?')
                : '');
        return new URLSearchParams(raw);
    } catch {
        return new URLSearchParams();
    }
}

function normalizeStep(raw) {
    if (!raw) return null;
    const v = String(raw).toLowerCase();
    return STEPS.some((s) => s.id === v) ? v : null;
}

export default class GcAgentConfig extends LightningElement {
    activeStep = DEFAULT_STEP;
    previewChannel = 'web';
    previewScenario = 'inbound-inquiry';
    navCollapsed = false;

    connectedCallback() {
        this._hydrateFromUrl();
        this._hydrateCollapsed();
        window.addEventListener('popstate', this._onNav);
        window.addEventListener('hashchange', this._onNav);
    }

    _hydrateCollapsed() {
        try {
            this.navCollapsed = localStorage.getItem(COLLAPSED_KEY) === '1';
        } catch {}
    }

    disconnectedCallback() {
        window.removeEventListener('popstate', this._onNav);
        window.removeEventListener('hashchange', this._onNav);
    }

    _onNav = () => this._hydrateFromUrl();

    _hydrateFromUrl() {
        const params = readSearch();
        const urlStep = normalizeStep(params.get('step'));
        let stored = null;
        try { stored = normalizeStep(localStorage.getItem(STORAGE_KEY)); } catch {}
        this.activeStep = urlStep ?? stored ?? DEFAULT_STEP;
        if (urlStep) {
            try { localStorage.setItem(STORAGE_KEY, urlStep); } catch {}
        }
    }

    _writeUrl() {
        const params = readSearch();
        params.set('step', this.activeStep);
        const qs = `?${params.toString()}`;
        if (window.location.hash.startsWith('#/')) {
            const [hashPath] = window.location.hash.split('?');
            history.replaceState({}, '', `${hashPath}${qs}`);
        } else {
            history.replaceState({}, '', `${window.location.pathname}${qs}`);
        }
    }

    get steps() { return STEPS; }

    get activeIndex() {
        return STEPS.findIndex((s) => s.id === this.activeStep);
    }

    get activeLabel() {
        return STEPS[this.activeIndex]?.label ?? '';
    }

    get activeDescription() {
        return STEPS[this.activeIndex]?.description ?? '';
    }

    get progressLabel() {
        const total = STEPS.length;
        const idx = Math.max(0, this.activeIndex);
        return `Step ${idx + 1} of ${total}`;
    }

    get canBack() { return this.activeIndex > 0; }
    get canNext() { return this.activeIndex < STEPS.length - 1; }

    get isFirst() { return this.activeIndex === 0; }
    get isLast()  { return this.activeIndex === STEPS.length - 1; }

    // Per-step render flags
    get isMessaging()     { return this.activeStep === 'messaging'; }
    get isKnowledge()     { return this.activeStep === 'knowledge'; }
    get isChannels()      { return this.activeStep === 'channels'; }
    get isInbound()       { return this.activeStep === 'inbound'; }
    get isQualification() { return this.activeStep === 'qualification'; }
    get isHandoff()       { return this.activeStep === 'handoff'; }
    get isOutbound()      { return this.activeStep === 'outbound'; }
    get isReview()        { return this.activeStep === 'review'; }

    handleStepChange(event) {
        const nextId = event.detail?.stepId;
        if (!nextId || nextId === this.activeStep) return;
        this.activeStep = nextId;
        try { localStorage.setItem(STORAGE_KEY, nextId); } catch {}
        this._writeUrl();
    }

    handleBack() {
        if (!this.canBack) return;
        this.activeStep = STEPS[this.activeIndex - 1].id;
        this._writeUrl();
    }

    handleNext() {
        if (!this.canNext) return;
        this.activeStep = STEPS[this.activeIndex + 1].id;
        this._writeUrl();
    }

    handleActivate() {
        // Prototype: no real activation — just flag it.
        // eslint-disable-next-line no-console
        console.info('[agent-config] activate clicked');
    }

    handlePreview(event) {
        this.previewChannel  = event.detail?.channel  ?? this.previewChannel;
        this.previewScenario = event.detail?.scenario ?? this.previewScenario;
        // eslint-disable-next-line no-console
        console.info('[agent-config] preview requested', event.detail);
    }

    handleHome() {
        // Prototype hook — leave a breadcrumb in the console for now.
        // eslint-disable-next-line no-console
        console.info('[agent-config] home clicked');
    }

    handleCollapseNav() {
        this.navCollapsed = !this.navCollapsed;
        try {
            localStorage.setItem(COLLAPSED_KEY, this.navCollapsed ? '1' : '0');
        } catch {}
    }

    get rootClass() {
        return this.navCollapsed ? 'gc-ac gc-ac_collapsed' : 'gc-ac';
    }
}
