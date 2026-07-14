import { LightningElement, wire } from 'lwc';
import { subscribe, unsubscribe, publish, MessageContext } from 'lightning/messageService';
import QUEUE_STATS_CHANNEL from '@salesforce/messageChannel/QueueStats__c';
import PRIORITY_FILTER_CHANNEL from '@salesforce/messageChannel/PriorityFilter__c';

const PILL_DEFS = [
    { id: 'sla-at-risk', countKey: 'slaAtRiskCount',  label: 'SLA',        icon: 'utility:clock',    variant: 'urgent', title: 'Inbound leads with SLA <= 15 min' },
    { id: 'needs-reply', countKey: 'needsReplyCount', label: 'Reply',      icon: 'utility:reply',    variant: null,     title: 'Prospects who acted last' },
    { id: 'hot',         countKey: 'hotCount',        label: 'Hot',        icon: 'utility:fire',     variant: 'hot',    title: 'Propensity >= 90' },
    { id: 'last-touch',  countKey: 'lastTouchCount',  label: 'Last touch', icon: 'utility:stop',     variant: null,     title: 'Final cadence step' }
];

export default class FigmaQueueStripV2 extends LightningElement {
    @wire(MessageContext) messageContext;
    _subscription = null;
    stats = null;
    activeFilterId = 'all';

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
        return !!this.stats;
    }

    get pills() {
        const stats = this.stats || {};
        return PILL_DEFS.map((def) => {
            const isActive = this.activeFilterId === def.id;
            const base = ['qs-item', 'qs-item-clickable'];
            if (def.variant === 'urgent') base.push('qs-item-urgent');
            if (def.variant === 'hot')    base.push('qs-item-hot');
            if (isActive) base.push('qs-item-active');
            const iconClass = def.variant === 'urgent'
                ? 'qs-icon qs-icon-urgent'
                : def.variant === 'hot'
                    ? 'qs-icon qs-icon-hot'
                    : 'qs-icon';
            return {
                id: def.id,
                label: def.label,
                icon: def.icon,
                title: def.title,
                isHot: def.id === 'hot',
                count: stats[def.countKey] ?? 0,
                className: base.join(' '),
                iconClass,
                ariaPressed: isActive ? 'true' : 'false'
            };
        });
    }

    handlePillClick(evt) {
        const id = evt.currentTarget.dataset.filter;
        if (!id) return;
        const next = this.activeFilterId === id ? 'all' : id;
        this.activeFilterId = next;
        if (this.messageContext) {
            publish(this.messageContext, PRIORITY_FILTER_CHANNEL, { filterId: next });
        }
    }
}