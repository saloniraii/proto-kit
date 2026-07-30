import { LightningElement } from 'lwc';

const FLAGS = [
    {
        id: 'closeDate',
        tone: 'error',
        lead: 'Close date is today',
        body: ' - deal at Proposal stage with budget unconfirmed. Needs same-day push to Commit or close date moved out.',
    },
    {
        id: 'titleMismatch',
        tone: 'warning',
        lead: 'Title mismatch',
        body: ' - opp notes call Hank Pym "CFO" but contact record says "Procurement Manager". Confirm who the real economic buyer is before assuming verbal commit authority.',
    },
    {
        id: 'pastLoss',
        tone: 'error',
        lead: 'Past loss pattern',
        body: ' - last expansion died on frozen budget (Aug 12, 2025). If budget is the risk again, don’t assume this renewal is safe on verbal alone.',
    },
];

const DOCS = [
    { id: 'quote', icon: 'utility:file', title: 'Renewal Price Quote v2', status: 'Awaiting Signature' },
    { id: 'msa1', icon: 'utility:success', title: 'Master Services Agreement v3', status: 'Signed / Completed' },
    { id: 'msa2', icon: 'utility:success', title: 'Master Services Agreement v3', status: 'Signed / Completed' },
];

const CONTACTS = [
    {
        id: 'janet',
        name: 'Janet Vance',
        title: 'VP Operations',
        pillLabel: 'Champion',
        pillClass: 'ctx-pill ctx-pill_success',
        signalLabel: 'Warm',
        signalClass: 'ctx-signal ctx-signal_warm',
        lastTouch: 'June 1, 2026',
        note: 'Opened renewal cycle; usage up, expansion possible',
    },
    {
        id: 'hank',
        name: 'Hank Pym',
        title: 'Procurement Manager',
        pillLabel: 'Economic Buyer',
        pillClass: 'ctx-pill ctx-pill_warning',
        signalLabel: 'Warm',
        signalClass: 'ctx-signal ctx-signal_warm',
        lastTouch: 'April 04, 2026',
        note: 'Budget holder; role recently changed, re-engage',
    },
    {
        id: 'kwame',
        name: 'Kwame Okafor',
        title: 'VP of Procurement',
        pillLabel: 'Blocker risk',
        pillClass: 'ctx-pill ctx-pill_error',
        signalLabel: 'Cooling',
        signalClass: 'ctx-signal ctx-signal_cool',
        lastTouch: 'July 18, 2026',
        note: 'Procurement gatekeeper; engagement cooling, needs attention',
    },
];

const CHIPS = [
    { id: 'rev', icon: 'utility:currency', label: '$2.9B Revenue' },
    { id: 'ind', icon: 'utility:company', label: 'Technology' },
    { id: 'emp', icon: 'utility:groups', label: '7,300 employees' },
    { id: 'loc', icon: 'utility:location', label: 'San Francisco, USA' },
    { id: 'own', icon: 'utility:user', label: 'Owner: Sona Allen', ownerBold: true },
];

const CORRESPONDENCE = [
    { id: 'c1', direction: 'out', subject: 'Renewal quote & pricing to Hank Pym', date: 'Jun 4, 2026' },
    { id: 'c2', direction: 'in', subject: 'Re: Procurement terms from Kwame Okafor', date: 'May 22, 2026' },
    { id: 'c3', direction: 'out', subject: "Renewal proposal to Hank Pym's team", date: 'May 21, 2026' },
];

const CHATTER = [
    { id: 'ch1', channel: '#enterprise-renewals', text: 'Sona mentioned DocuSign budget concern in thread', when: '3 days ago' },
    { id: 'ch2', channel: '#procurement-deals', text: "Kwame's team flagged as slow on approvals this quarter", when: '1 week ago' },
];

export default class AccountContext extends LightningElement {
    detailsOpen = true;

    get flags() {
        return FLAGS.map((f) => ({
            ...f,
            leadClass: `ctx-flag__lead ctx-flag__lead_${f.tone}`,
            cardClass: `ctx-flag ctx-flag_${f.tone}`,
        }));
    }
    get docs() { return DOCS; }
    get contacts() { return CONTACTS; }
    get chips() { return CHIPS; }
    get correspondence() {
        return CORRESPONDENCE.map((c) => ({
            ...c,
            icon: c.direction === 'out' ? 'utility:forward' : 'utility:back',
        }));
    }
    get chatter() { return CHATTER; }
    get accordionIcon() { return this.detailsOpen ? 'utility:chevrondown' : 'utility:chevronright'; }
    get detailsBodyClass() {
        return this.detailsOpen ? 'ctx-accordion__body' : 'ctx-accordion__body ctx-accordion__body_hidden';
    }
    handleToggleDetails() {
        this.detailsOpen = !this.detailsOpen;
    }
    handleDraftEmail() { /* prototype stub */ }
}
