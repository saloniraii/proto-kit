import { LightningElement, api } from 'lwc';

/**
 * ui-warroom-signals. The Conversations panel, which is the default
 * right-hand pane of the Warroom card: a reverse-chronological feed of
 * signals the agents picked up and what each one did about it.
 *
 * Rows that carry a `recordId` are clickable and drill into the
 * spotlight. The rest (a prospector finding a brand new target, for
 * instance) have nothing to drill into and render as plain text.
 *
 * Callers pass events already enriched with `recordName` and
 * `recordOrg`.
 */

// Each agent gets a consistent dot color so you can scan the feed for
// one agent's work without reading every line. Keyed by agent rather
// than by hue, so the stylesheet owns which SLDS ramp each one lands on.
const AGENT_DOTS = {
    Orchestrator: 'orchestrator',
    Writer: 'writer',
    Dialer: 'dialer',
    Coach: 'coach',
    Prospector: 'prospector'
};

export default class WarroomSignals extends LightningElement {
    rows = [];

    _events = [];

    @api
    get events() {
        return this._events;
    }
    set events(value) {
        this._events = Array.isArray(value) ? value : [];
        this._buildRows();
    }

    get countLabel() {
        return `${this.rows.length} live`;
    }

    _buildRows() {
        this.rows = this._events.map((event) => {
            const clickable = Boolean(event.recordId);
            const classes = ['warroom-signals__row'];
            if (event.isFresh) {
                classes.push('warroom-signals__row_fresh');
            }
            if (clickable) {
                classes.push('warroom-signals__row_clickable');
            }
            return {
                ...event,
                disabled: !clickable,
                rowClass: classes.join(' '),
                agentDotClass: `warroom-signals__agent-dot warroom-signals__agent-dot_${
                    AGENT_DOTS[event.agent] || 'writer'
                }`,
                agentLabel: `${event.agent} · ${event.latencyMs}ms`
            };
        });
    }

    handleRowClick(event) {
        const recordId = event.currentTarget.dataset.id;
        if (!recordId) {
            return;
        }
        this.dispatchEvent(
            new CustomEvent('recordselect', {
                detail: { recordId },
                bubbles: true,
                composed: true
            })
        );
    }
}
