import { LightningElement, api } from 'lwc';

/**
 * Activity Timeline — SLDS "activity-timeline" blueprint.
 * Two collapsible sections (Upcoming & Past) of task/event/call/email cards.
 * Each item is a plain object from data/tasks (see splitTasksForTimeline()).
 *
 * @api upcoming : array of task objects (future-dated items)
 * @api past     : array of task objects (past-dated items)
 *
 * Events:
 *   action { type } — bubbles + composed; fired when user clicks a quick
 *     action button (Log a Call / New Task / New Event / Email).
 */
export default class ActivityTimeline extends LightningElement {
    @api upcoming = [];
    @api past = [];

    upcomingOpen = true;
    pastOpen = true;

    get upcomingCount() { return (this.upcoming || []).length; }
    get pastCount() { return (this.past || []).length; }

    get upcomingWithKeys() {
        return (this.upcoming || []).map((t) => ({ ...t, key: t.id }));
    }

    get pastWithKeys() {
        return (this.past || []).map((t) => ({ ...t, key: t.id }));
    }

    get upcomingToggleIcon() {
        return this.upcomingOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get pastToggleIcon() {
        return this.pastOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    handleToggleUpcoming() {
        this.upcomingOpen = !this.upcomingOpen;
    }

    handleTogglePast() {
        this.pastOpen = !this.pastOpen;
    }

    handleAction(event) {
        this.dispatchEvent(
            new CustomEvent('action', {
                detail: { type: event.currentTarget.dataset.type },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
