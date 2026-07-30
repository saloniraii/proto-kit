import { LightningElement } from 'lwc';
import {
    getWarroomRecords,
    getSignalEvents,
    getSpotlightForRecord,
    getVisitors,
    METRO_VOLUMES
} from 'data/warroom';

/**
 * ui-warroom-card. The Warroom hero at the top of the Overview tab.
 *
 * Owns all Warroom state: which metro and which person are selected,
 * whether the body shows the map or the people board, and how the people
 * board is grouped.
 *
 * The card has no visible header. Its view switcher and the people
 * grouping control float over the top of the body instead, so the map gets
 * the whole card height, and the card's name is carried by assistive text.
 *
 * The right-hand column has three states, and this component decides
 * which one is showing. It opens on the signal feed. Clicking a metro
 * bubble swaps in that metro's roster, except where the metro holds a
 * single record, in which case the roster would be a list of one and we
 * skip straight to the spotlight. Clicking a feed row also skips
 * straight there, since the row already names the person.
 *
 * Actions taken in the spotlight are resolved locally. Escalating a
 * record marks it escalated, records the escalation on its timeline, and
 * pushes a fresh entry onto the signal feed so the consequence shows up
 * where the user expects to see agent activity.
 */

const VIEW_OPTIONS = [
    { label: 'Map', value: 'map', icon: 'utility:location' },
    { label: 'People', value: 'people', icon: 'utility:groups' }
];

const GROUP_OPTIONS = [
    { label: 'Intent', value: 'intent' },
    { label: 'Source', value: 'source' }
];

export default class WarroomCard extends LightningElement {
    groupOptions = GROUP_OPTIONS;

    view = 'map';
    groupBy = 'intent';
    actionMessage = null;

    records = getWarroomRecords();
    visitors = getVisitors();
    spotlight = null;

    _events = getSignalEvents();
    _recordsById = new Map();
    _selectedMetro = null;
    _selectedRecordId = null;

    connectedCallback() {
        this.records.forEach((record) => this._recordsById.set(record.id, record));
    }

    // --- Header --------------------------------------------------------

    get isMapView() {
        return this.view === 'map';
    }

    get isPeopleView() {
        return this.view === 'people';
    }

    // One pill per view. aria-pressed carries strings so the unselected
    // pill still renders the attribute rather than dropping it.
    get viewPills() {
        return VIEW_OPTIONS.map((option) => {
            const selected = option.value === this.view;
            return {
                ...option,
                pressed: selected ? 'true' : 'false',
                pillClass: selected
                    ? 'warroom-card__pill warroom-card__pill_selected slds-p-vertical_xx-small slds-p-horizontal_x-small slds-text-body_regular'
                    : 'warroom-card__pill slds-p-vertical_xx-small slds-p-horizontal_x-small slds-text-body_regular'
            };
        });
    }

    /** Names the card for screen readers. The visible header is gone. */
    get title() {
        return this.isMapView ? 'Warroom, live agents in action' : 'Warroom, live visitors on your site';
    }

    // --- Body ----------------------------------------------------------

    get selectedMetro() {
        return this._selectedMetro;
    }

    get showSpotlight() {
        return Boolean(this.spotlight);
    }

    get showRoster() {
        return !this.spotlight && Boolean(this._selectedMetro);
    }

    get showFeed() {
        return !this.spotlight && !this._selectedMetro;
    }

    get metroRecords() {
        return this._selectedMetro ? this._recordsIn(this._selectedMetro) : [];
    }

    get metroLabel() {
        return this.metroRecords[0]?.metroLabel || '';
    }

    get metroVolume() {
        return METRO_VOLUMES[this._selectedMetro] || 0;
    }

    /**
     * Back returns to wherever the spotlight was opened from. A metro
     * holding one record has no roster to return to, so that case goes
     * all the way back to the Leads panel.
     */
    get spotlightBackLabel() {
        const metro = this.spotlight?.metro;
        const siblings = metro ? this._recordsIn(metro) : [];
        return siblings.length > 1
            ? `Back to ${siblings[0].metroLabel}`
            : 'Back to leads';
    }

    /**
     * The Leads panel needs the person's name and whether they are in a live
     * conversation, neither of which the raw events carry. Live is the same
     * flag the metro roster badges its rows with.
     */
    get feedEvents() {
        return this._events.map((event) => {
            const record = event.recordId ? this._recordsById.get(event.recordId) : null;
            return {
                ...event,
                recordName: record ? record.name : null,
                recordOrg: record ? record.org : null,
                recordLive: record ? Boolean(record.live) : false
            };
        });
    }

    // --- Handlers ------------------------------------------------------

    handleViewSelect(event) {
        this.view = event.currentTarget.dataset.view;
    }

    handleGroupChange(event) {
        this.groupBy = event.detail.value;
    }

    handleMetroSelect(event) {
        const { metroId } = event.detail;
        const records = this._recordsIn(metroId);
        if (!records.length) {
            return;
        }
        this._selectedMetro = metroId;
        this.actionMessage = null;
        this.spotlight = records.length === 1 ? getSpotlightForRecord(records[0].id) : null;
        this._selectedRecordId = records.length === 1 ? records[0].id : null;
    }

    handleRecordSelect(event) {
        const { recordId } = event.detail;
        if (recordId === this._selectedRecordId) {
            return;
        }
        const record = this._recordsById.get(recordId);
        if (!record) {
            return;
        }
        this._selectedRecordId = recordId;
        this._selectedMetro = record.metro;
        this.spotlight = getSpotlightForRecord(recordId);
        this.actionMessage = null;
    }

    handleSpotlightBack() {
        const metro = this.spotlight?.metro;
        if (metro && this._recordsIn(metro).length > 1) {
            this._selectedRecordId = null;
            this.spotlight = null;
            this.actionMessage = null;
            return;
        }
        this.handleBackToFeed();
    }

    handleBackToFeed() {
        this._selectedMetro = null;
        this._selectedRecordId = null;
        this.spotlight = null;
        this.actionMessage = null;
    }

    handleAction(event) {
        const { action } = event.detail;
        if (action === 'escalate') {
            this._escalate();
        } else if (action === 'pause') {
            this._pause();
        } else {
            this.actionMessage = `Opening ${this.spotlight.name} in a new tab.`;
        }
    }

    handleDismissMessage() {
        this.actionMessage = null;
    }

    // --- Action results ------------------------------------------------

    _recordsIn(metroId) {
        return this.records.filter((record) => record.metro === metroId);
    }

    _escalate() {
        const spotlight = this.spotlight;
        this.spotlight = {
            ...spotlight,
            escalated: true,
            agents: [
                {
                    id: 'escalation',
                    name: 'Orchestrator',
                    tone: 'success',
                    status: 'Handed the record to the seller with full context',
                    age: 'now'
                },
                ...spotlight.agents
            ],
            activity: [
                ...spotlight.activity,
                { id: 'escalation', age: 'now', kind: 'call', text: 'Escalated to seller, context package attached' }
            ]
        };
        this._prependSignal({
            id: `sg-escalate-${spotlight.recordId}`,
            recordId: spotlight.recordId,
            signalText: 'was escalated from the Warroom',
            stamp: 'Escalation · Seller_Owned',
            agent: 'Orchestrator',
            responseText: 'packaged the cadence history and handed off to the account seller',
            latencyMs: 210
        });
        this.actionMessage = `${spotlight.name} escalated to the seller.`;
    }

    _pause() {
        const spotlight = this.spotlight;
        this.spotlight = {
            ...spotlight,
            paused: true,
            cadence: { ...spotlight.cadence, label: `Paused at step ${spotlight.cadence.current}` },
            activity: [
                ...spotlight.activity,
                { id: 'pause', age: 'now', kind: 'missed', text: 'Cadence paused from the Warroom' }
            ]
        };
        this._prependSignal({
            id: `sg-pause-${spotlight.recordId}`,
            recordId: spotlight.recordId,
            signalText: 'had their cadence paused from the Warroom',
            stamp: 'Cadence · Manual_Hold',
            agent: 'Coach',
            responseText: 'held all outbound and scheduled a review in 7 days',
            latencyMs: 150
        });
        this.actionMessage = `Cadence paused for ${spotlight.name}.`;
    }

    /**
     * Put a new event at the top of the feed and clear the previous
     * freshness highlight, so only the newest row is tinted.
     */
    _prependSignal(event) {
        const existing = this._events
            .filter((e) => e.id !== event.id)
            .map((e) => (e.isFresh ? { ...e, isFresh: false } : e));
        this._events = [{ ...event, timestamp: 'just now', isFresh: true }, ...existing];
    }
}
