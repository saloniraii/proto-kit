import { LightningElement, api } from 'lwc';
import {
    publish,
    subscribe,
    unsubscribe,
    PRIORITY_SELECTION_CHANNEL,
    QUEUE_STATS_CHANNEL,
    PRIORITY_FILTER_CHANNEL
} from 'lightning/messageService';

const CHANNEL_ORDER = [
    { channel: 'Email', icon: 'utility:email' },
    { channel: 'Call', icon: 'utility:call' },
    { channel: 'LinkedIn', icon: 'utility:socialshare' },
    { channel: 'SMS', icon: 'utility:sms' },
    { channel: 'WhatsApp', icon: 'utility:chat' }
];

// V10: placeholder seller name for the welcome card greeting — no logged-in
// user concept in this prototype yet, so this stands in for "the rep".
const SELLER_FIRST_NAME = 'Alex';

// V10: mock count of Agentforce-worked leads ready for the rep to take over.
// No real handoff data model exists in this prototype; this is a static
// stand-in for the welcome card.
const AGENTFORCE_HANDOFFS_READY = 1;

export default class FigmaQueueDashboardV2 extends LightningElement {
    // This lightweight pub/sub shim (see lightning/messageService) has no
    // real wire adapter behind MessageContext — @wire(MessageContext) throws
    // a constructor error here. subscribe()/publish() only use this field as
    // a truthy readiness gate, so a plain field is all that's needed.
    messageContext = true;

    @api version;
    _subscription = null;
    stats = null;
    activeFilterId = 'all';

    get isVersion10() {
        return Number(this.version) === 10;
    }

    // V10: top-of-screen welcome card shown above the existing queue
    // dashboard content — a friendlier greeting + quick summary of what's
    // coming up, instead of jumping straight into stats/graphs.
    get welcomeGreeting() {
        return `Let's get to work, ${SELLER_FIRST_NAME}.`;
    }

    get welcomeHotCount() {
        return this.stats?.hotCount ?? 0;
    }

    get welcomeHandoffCount() {
        return AGENTFORCE_HANDOFFS_READY;
    }

    get hasWelcomeHotLeads() {
        return this.welcomeHotCount > 0;
    }

    get welcomeHotLabel() {
        return this.welcomeHotCount === 1 ? 'hot lead needs' : 'hot leads need';
    }

    get hasWelcomeHandoffs() {
        return this.welcomeHandoffCount > 0;
    }

    get welcomeHandoffLabel() {
        return this.welcomeHandoffCount === 1 ? 'lead' : 'leads';
    }

    // V10: the live priority list expands to fill this space instead, so the
    // "Today's Queue" stats/perf card is removed for this version.
    get showDashboardCard() {
        return !this.isVersion10;
    }

    renderedCallback() {
        if (!this._subscription && this.messageContext) {
            this._subscription = subscribe(this.messageContext, QUEUE_STATS_CHANNEL, (msg) => {
                this.stats = msg;
                if (msg && msg.activeFilterId) {
                    this.activeFilterId = msg.activeFilterId;
                }
            });
        }
    }

    disconnectedCallback() {
        if (this._subscription) {
            unsubscribe(this._subscription);
            this._subscription = null;
        }
    }

    get hasStats() {
        return !!this.stats && this.stats.total > 0;
    }

    get greeting() {
        return "Let's get to work, Sydney";
    }

    get topLeadFirstName() {
        const name = this.stats?.topLead?.name || '';
        return name.split(' ')[0] || '';
    }

    get topLeadShortHint() {
        const top = this.stats?.topLead;
        if (top?.sla?.label) return top.sla.label.toLowerCase();
        return 'top priority';
    }

    get total() {
        return this.stats?.total ?? 0;
    }

    get channelTiles() {
        const rows = this.stats?.byChannel || [];
        const countByChannel = {};
        rows.forEach((r) => {
            countByChannel[r.channel] = r.count;
        });
        return CHANNEL_ORDER.map((c) => ({
            channel: c.channel,
            icon: c.icon,
            count: countByChannel[c.channel] ?? 0
        }));
    }

    get perfTiles() {
        // Weekly SDR performance snapshot. Mock values — tuned for an enterprise SDR persona.
        const raw = [
            {
                id: 'meetings',
                icon: 'utility:event',
                iconTint: 'brand',
                label: 'Meetings booked',
                value: '8',
                quota: { current: 8, target: 12, unit: '' },
                delta: '+3 vs last wk',
                deltaDir: 'up'
            },
            {
                id: 'sqls',
                icon: 'utility:check',
                iconTint: 'success',
                label: 'SQLs',
                value: '5',
                quota: { current: 5, target: 8, unit: '' },
                delta: '+1 vs last wk',
                deltaDir: 'up'
            },
            {
                id: 'pipeline',
                icon: 'utility:currency',
                iconTint: 'pipeline',
                label: 'Pipeline generated',
                value: '$1.24M',
                sub: 'avg deal $248k',
                delta: '+$320k vs last wk',
                deltaDir: 'up'
            },
            {
                id: 'connect',
                icon: 'utility:call',
                iconTint: 'neutral',
                label: 'Connect rate',
                value: '32%',
                sub: '41 dials / 13 connects',
                delta: '+4pts vs last wk',
                deltaDir: 'up'
            },
            {
                id: 'reply',
                icon: 'utility:reply',
                iconTint: 'neutral',
                label: 'Reply rate',
                value: '11%',
                sub: '118 sent / 13 replies',
                delta: '-2pts vs last wk',
                deltaDir: 'down'
            },
            {
                id: 'activities',
                icon: 'utility:activity',
                iconTint: 'neutral',
                label: 'Activities today',
                value: '27',
                sub: '21 emails · 6 calls',
                delta: 'on track',
                deltaDir: 'flat'
            }
        ];

        return raw.map((t) => {
            const hasQuota = !!t.quota;
            const pct = hasQuota ? Math.max(0, Math.min(100, Math.round((t.quota.current / t.quota.target) * 100))) : 0;
            const quotaHealth = hasQuota ? (pct >= 80 ? 'on-track' : pct >= 50 ? 'warn' : 'behind') : null;
            return {
                id: t.id,
                icon: t.icon,
                iconClass: `qd-perf-icon qd-perf-icon-${t.iconTint}`,
                label: t.label,
                value: t.value,
                hasDelta: !!t.delta,
                delta: t.delta,
                deltaIcon: t.deltaDir === 'up' ? 'utility:arrowup' : t.deltaDir === 'down' ? 'utility:arrowdown' : 'utility:dash',
                deltaClass: `qd-perf-delta qd-perf-delta-${t.deltaDir}`,
                hasQuota,
                quotaLabel: hasQuota ? `${t.quota.current} of ${t.quota.target} · ${pct}%` : '',
                quotaFillClass: `qd-perf-quota-fill qd-perf-quota-${quotaHealth}`,
                quotaFillStyle: hasQuota ? `width: ${pct}%;` : '',
                hasSub: !hasQuota && !!t.sub,
                sub: t.sub || ''
            };
        });
    }

    get topLeadName() {
        return this.stats?.topLead?.name || '';
    }

    get topLeadSubtitle() {
        return this.stats?.topLead?.subtitle || '';
    }

    get topLeadWhy() {
        return this.stats?.topLead?.whyNow || '';
    }

    get topLeadScore() {
        return this.stats?.topLead?.score ?? '';
    }

    get topLeadChannel() {
        return this.stats?.topLead?.actionChannel || '';
    }

    get hasTop() {
        return !!this.stats?.topLead;
    }

    get needsReplyCount() {
        return this.stats?.needsReplyCount ?? 0;
    }

    get hotCount() {
        return this.stats?.hotCount ?? 0;
    }

    get slaAtRiskCount() {
        return this.stats?.slaAtRiskCount ?? 0;
    }

    get lastTouchCount() {
        return this.stats?.lastTouchCount ?? 0;
    }

    handleStartTop() {
        const top = this.stats?.topLead;
        if (!top || !this.messageContext) return;
        publish(this.messageContext, PRIORITY_SELECTION_CHANNEL, top);
        this.dispatchEvent(new CustomEvent('priorityselect', { detail: top }));
    }

    handleStatClick(evt) {
        const id = evt.currentTarget.dataset.filter;
        if (!id) return;
        const next = this.activeFilterId === id ? 'all' : id;
        this.activeFilterId = next;
        if (this.messageContext) {
            publish(this.messageContext, PRIORITY_FILTER_CHANNEL, { filterId: next });
        }
    }

    _statClass(id, baseExtra) {
        const base = ['qd-stat', 'qd-stat-btn'];
        if (baseExtra) base.push(baseExtra);
        if (this.activeFilterId === id) base.push('qd-stat-pressed');
        return base.join(' ');
    }

    get slaStatClass()        { return this._statClass('sla-at-risk', 'qd-stat-hero'); }
    get needsReplyStatClass() { return this._statClass('needs-reply'); }
    get hotStatClass()        { return this._statClass('hot'); }
    get lastTouchStatClass()  { return this._statClass('last-touch'); }

    _heroClass(id) {
        const base = ['qd-hero-chip'];
        if (this.activeFilterId === id) base.push('qd-hero-pressed');
        return base.join(' ');
    }

    get heroHotClass()        { return this._heroClass('hot'); }
    get heroReplyClass()      { return this._heroClass('needs-reply'); }
    get heroLastTouchClass()  { return this._heroClass('last-touch'); }

    get slaPressed()        { return this.activeFilterId === 'sla-at-risk' ? 'true' : 'false'; }
    get needsReplyPressed() { return this.activeFilterId === 'needs-reply' ? 'true' : 'false'; }
    get hotPressed()        { return this.activeFilterId === 'hot' ? 'true' : 'false'; }
    get lastTouchPressed()  { return this.activeFilterId === 'last-touch' ? 'true' : 'false'; }
}