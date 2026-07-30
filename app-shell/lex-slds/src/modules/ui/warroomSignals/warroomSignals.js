import { LightningElement, api } from 'lwc';

/**
 * ui-warroom-signals. The Leads panel, which is the default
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
/** Live conversations across the whole book, which the feed samples. */
const LIVE_COUNT = 2100;
const LIVE_COUNT_LABEL = '2.1k live';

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

    /**
     * The rows are a sample of the stream rather than all of it, so the
     * badge reports how many conversations are running across the book
     * instead of counting what fits in the rail.
     */
    get countLabel() {
        return LIVE_COUNT_LABEL;
    }

    /**
     * Says which of the two numbers the list is showing, the way the metro
     * roster does, because the badge above it reports the other one.
     */
    get showingLabel() {
        const count = this.rows.length;
        return `Showing ${count} of ${LIVE_COUNT.toLocaleString()} conversations`;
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
                live: Boolean(event.recordLive),
                // Bare elapsed time, like the roster's rows. The fixtures
                // carry "3s ago" because the spotlight reads them as prose.
                age: String(event.timestamp || '').replace(/\s*ago$/, ''),
                // Tags then action, joined the way the roster joins origin
                // and topics, so the row closes on one line.
                reason: [event.stamp, event.responseText].filter(Boolean).join(' · '),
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
