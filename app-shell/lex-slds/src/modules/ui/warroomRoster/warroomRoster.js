import { LightningElement, api } from 'lwc';
import { TONE_ORDER } from 'data/warroom';

const ROSTER_AGES = ['3s', '12s', '34s', '47s', '1m', '2m', '3m', '5m'];

/**
 * ui-warroom-roster. The panel between a metro bubble and one person's
 * spotlight.
 *
 * Sizing the map bubbles by volume means a click can land on fourteen
 * records at once, so something has to disambiguate. Metros holding a
 * single record skip this step entirely: the card sends those straight
 * to the spotlight, because making someone pick from a list of one is
 * a step that buys nothing.
 */

// Anyone in a live conversation floats to the top, then hottest first,
// so the roster opens on whoever most needs a human.
function compareRecords(a, b) {
    if (a.live !== b.live) {
        return a.live ? -1 : 1;
    }
    const byTone = TONE_ORDER.indexOf(a.tone) - TONE_ORDER.indexOf(b.tone);
    return byTone === 0 ? a.name.localeCompare(b.name) : byTone;
}

export default class WarroomRoster extends LightningElement {
    rows = [];
    // The feed this panel covers is the Leads panel, and the chevron is
    // the only thing carrying that, so it says where it goes.
    backLabel = 'Back to leads';

    _records = [];

    @api metroLabel;
    /** Conversations running in the metro. The rows are a sample of it. */
    @api metroVolume;

    @api
    get records() {
        return this._records;
    }
    set records(value) {
        this._records = Array.isArray(value) ? value : [];
        this._buildRows();
    }

    // Says which of the two numbers it is showing, because the bubble
    // that got you here was labelled with the other one.
    get countLabel() {
        const count = this.rows.length;
        if (!this.metroVolume || this.metroVolume <= count) {
            return `${count} ${count === 1 ? 'conversation' : 'conversations'}`;
        }
        return `Showing ${count} of ${this.metroVolume.toLocaleString()} conversations`;
    }

    get liveCount() {
        return this.rows.filter((row) => row.live).length;
    }

    // Sits in the header badge, where the leads feed puts its own live
    // count. Absent rather than zeroed when nothing is running, which reads
    // as quiet on its own and saves a badge that says nothing.
    get hasLive() {
        return this.liveCount > 0;
    }

    get liveLabel() {
        return `${this.liveCount} live`;
    }

    _buildRows() {
        this.rows = [...this._records].sort(compareRecords).map((record, index) => ({
            ...record,
            age: ROSTER_AGES[index % ROSTER_AGES.length],
            subtitle: record.org ? `${record.org} · ${record.title}` : record.title,
            reason: [record.sourceLabel, ...(record.signalLabels || [])].join(' · ')
        }));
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

    handleBack() {
        this.dispatchEvent(new CustomEvent('backtofeed', { bubbles: true, composed: true }));
    }
}
