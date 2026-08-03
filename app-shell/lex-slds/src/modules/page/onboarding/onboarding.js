import { LightningElement } from 'lwc';
import { navigate, linkHref } from '../../../router';

/**
 * Variant-aware first-run onboarding. The four Starter landing pages
 * (public/landing/variant-N.html) deep-link here as
 * `/starter/onboarding?variant=1..4`. Copy, CTAs, and the primary
 * suggested action are all driven by the variant id.
 *
 * If no ?variant= is present we still render — falling back to the
 * generic "New Customers are waiting" variant — so a user hitting the
 * URL directly still sees something coherent.
 */

const VARIANTS = {
    '1': {
        badge: 'You arrived from: "New customers are waiting"',
        title: 'Let\'s find the customers already in your conversations.',
        subtitle: 'Connect one inbox and Starter will surface the leads you\'ve already had — no data entry, no manual capture.',
        steps: [
            { label: 'Connect your inbox', detail: 'Gmail or Outlook — read-only, one click.', done: false, primary: true },
            { label: 'Review your first suggested leads', detail: 'Starter scans 30 days back and pulls the people who asked.', done: false },
            { label: 'Approve your first draft follow-up', detail: 'Every suggestion arrives with a first-draft reply.', done: false },
        ],
        primaryCta: 'Connect Gmail',
        secondaryCta: 'I\'ll do this later',
        accent: '#0176D3',
        accentSoft: '#E8F4FE',
        mockTitle: 'Suggested leads · from your inbox',
        mockRows: [
            ['Priya G. · WestSide Bakery', 'Wants pricing'],
            ['Marco A. · Nova Design Co.', 'Asked about scope'],
            ['Sara L. · Hillcrest Vet', 'Ready to book'],
        ],
    },
    '2': {
        badge: 'You arrived from: "Unify your stack. Find new customers."',
        title: 'Let\'s connect the tools your team already lives in.',
        subtitle: 'Every customer signal from every app, on one timeline. Start with the one your team touches most.',
        steps: [
            { label: 'Choose your first integration', detail: 'Gmail, Slack, QuickBooks, Stripe, Shopify — pick whichever runs your day.', done: false, primary: true },
            { label: 'See a unified customer timeline', detail: 'We\'ll pick one live customer and stitch their story from your tools.', done: false },
            { label: 'Turn on a cross-tool trigger', detail: 'Example: new Stripe invoice → renewal reminder auto-scheduled.', done: false },
        ],
        primaryCta: 'Pick your first tool',
        secondaryCta: 'Show me the full integration list',
        accent: '#5867E8',
        accentSoft: '#EEF0FC',
        mockTitle: 'Tools ready to connect',
        mockRows: [
            ['Gmail · Inbox + calendar', 'One click'],
            ['Slack · Team messages', 'One click'],
            ['Stripe · Payments + invoicing', 'One click'],
            ['QuickBooks · Ledger + AR', 'One click'],
        ],
    },
    '3': {
        badge: 'You arrived from: "Close Faster. Never Lose a Renewal."',
        title: 'Let\'s pipe your real deals into Starter.',
        subtitle: 'We\'ll map your lead-to-cash flow — Opportunity → Quote → Order → Contract → Billing — and show you where deals slip today.',
        steps: [
            { label: 'Import your open deals', detail: 'Paste from a spreadsheet, or connect your existing CRM.', done: false, primary: true },
            { label: 'Set your quote template', detail: 'Your pricing, your terms. Starter drafts every quote from it.', done: false },
            { label: 'Set renewal reminders on active contracts', detail: '60 / 30 / 7 day heads-up, drafted outreach included.', done: false },
        ],
        primaryCta: 'Import my open deals',
        secondaryCta: 'Start with a sample pipeline',
        accent: '#2E844A',
        accentSoft: '#E7F5EC',
        mockTitle: 'Your first pipeline · draft',
        mockRows: [
            ['Prairie & Oak · $18,400', 'Quote → Order'],
            ['Route 6 Coffee · $9,200', 'Negotiation'],
            ['Nova Design · $32,000', 'Contract sent'],
        ],
    },
    '4': {
        badge: 'You arrived from: "Your Business on Autopilot"',
        title: 'Let\'s put your customer base on watch.',
        subtitle: 'Point Starter at your existing customers and it starts scoring health, flagging silence, and drafting saves — from day one.',
        steps: [
            { label: 'Import your top 20 customers', detail: 'Paste a list, or pull from Stripe / QuickBooks in one step.', done: false, primary: true },
            { label: 'Load your renewal dates', detail: 'Every contract date on one calendar. 60 / 30 / 7 day alarms armed.', done: false },
            { label: 'Turn on the weekly digest', detail: 'One email every Monday: who\'s green, who\'s yellow, who to save.', done: false },
        ],
        primaryCta: 'Import my customers',
        secondaryCta: 'Show me a sample digest',
        accent: '#B85D00',
        accentSoft: '#FBEEDC',
        mockTitle: 'Health · your customer base',
        mockRows: [
            ['Green · thriving', '14 · $312k ARR'],
            ['Yellow · watch', '4 · $88k ARR'],
            ['Red · at risk', '2 · $34k ARR'],
        ],
    },
};

const DEFAULT_VARIANT = '1';

export default class Onboarding extends LightningElement {
    _variantId = DEFAULT_VARIANT;

    connectedCallback() {
        const params = new URLSearchParams(window.location.search);
        const raw = params.get('variant');
        if (raw && VARIANTS[raw]) {
            this._variantId = raw;
            try {
                sessionStorage.setItem('smb-variant', raw);
            } catch { /* storage unavailable */ }
        } else {
            try {
                const stored = sessionStorage.getItem('smb-variant');
                if (stored && VARIANTS[stored]) this._variantId = stored;
            } catch { /* storage unavailable */ }
        }
    }

    get variant() {
        return VARIANTS[this._variantId] || VARIANTS[DEFAULT_VARIANT];
    }

    get variantId() { return this._variantId; }

    get accentStyle() {
        const v = this.variant;
        return `--onb-accent: ${v.accent}; --onb-accent-soft: ${v.accentSoft};`;
    }

    get stepsWithIndex() {
        return this.variant.steps.map((s, i) => ({
            ...s,
            key: `step-${i}`,
            index: i + 1,
            markerClass: s.primary ? 'onb-step__marker onb-step__marker_primary' : 'onb-step__marker',
        }));
    }

    get mockRowsPrepared() {
        return this.variant.mockRows.map((row, i) => ({
            key: `mock-${i}`,
            label: row[0],
            value: row[1],
        }));
    }

    get variantChooserHref() {
        // Landing pages live under /landing/. Back-link honors the current
        // dev-server origin so it works from any port.
        return `/landing/index.html`;
    }

    handlePrimaryCta() {
        // Prototype: primary CTA marks first step done and drops into the
        // real Starter Suite home so the user experiences the actual product
        // shell after the framed onboarding.
        navigate('/starter');
    }

    handleSecondaryCta() {
        navigate('/starter');
    }
}
