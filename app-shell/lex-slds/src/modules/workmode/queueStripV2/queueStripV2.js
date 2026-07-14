import { LightningElement, api } from 'lwc';
// TODO: Implement custom event-based communication instead of Lightning Message Service

const PILL_DEFS = [
    { id: 'sla-at-risk', countKey: 'slaAtRiskCount',  label: 'SLA',        icon: 'utility:clock',    variant: 'urgent', title: 'Inbound leads with SLA <= 15 min' },
    { id: 'needs-reply', countKey: 'needsReplyCount', label: 'Reply',      icon: 'utility:reply',    variant: null,     title: 'Prospects who acted last' },
    { id: 'hot',         countKey: 'hotCount',        label: 'Hot',        icon: 'utility:fire',     variant: 'hot',    title: 'Propensity >= 90' },
    { id: 'last-touch',  countKey: 'lastTouchCount',  label: 'Last touch', icon: 'utility:stop',     variant: null,     title: 'Final cadence step' }
];

export default class QueueStripV2 extends LightningElement {
    @api stats = null;
    @api activeFilterId = 'all';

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
        this.dispatchEvent(new CustomEvent('filterchange', {
            detail: { filterId: next }
        }));
    }
}