import { LightningElement, api } from 'lwc';
import { TONE_ORDER } from 'data/warroom';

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

    get summary() {
        const live = this.rows.filter((row) => row.live).length;
        return live
            ? `${live} in a live conversation right now`
            : 'No live conversations, cadences running on schedule';
    }

    _buildRows() {
        this.rows = [...this._records].sort(compareRecords).map((record) => ({
            ...record,
            toneClass: `warroom-roster__tone warroom-roster__tone_${record.tone}`,
            subtitle: record.org ? `${record.org} · ${record.title}` : record.title,
            // Why the record is here and what has come up on it. Two
            // rosters of the same size read very differently once you can
            // see that one is all HubSpot imports and the other is all
            // pricing questions.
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
