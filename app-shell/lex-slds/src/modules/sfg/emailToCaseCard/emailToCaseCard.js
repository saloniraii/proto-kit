import { api, LightningElement } from 'lwc';

/**
 * Standalone info card rendered on the Calendar Sync for Partner
 * feature page, just under the Turn On section. Shows a "Partner"
 * cloud chip, "Email-to-Case" title, and two full-width progress
 * bars for Assigned Users and Active Users. Static-authored
 * sample values per the Feature Card reference.
 */
export default class EmailToCaseCard extends LightningElement {
    @api assignedValue = 300;
    @api assignedTotal = 600;
    @api activeValue = 300;
    @api activeTotal = 600;

    get assignedPct() {
        return this._pct(this.assignedValue, this.assignedTotal);
    }

    get activePct() {
        return this._pct(this.activeValue, this.activeTotal);
    }

    get assignedFillStyle() {
        return `width: ${this.assignedPct}%;`;
    }

    get activeFillStyle() {
        return `width: ${this.activePct}%;`;
    }

    get assignedLabel() {
        return `${this.assignedValue} of ${this.assignedTotal} users assigned`;
    }

    get activeLabel() {
        return `${this.activeValue} of ${this.activeTotal} users active`;
    }

    _pct(v, t) {
        if (!t || t <= 0) return 0;
        return Math.max(0, Math.min(100, Math.round((v / t) * 100)));
    }
}
