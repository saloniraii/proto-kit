import { LightningElement, api } from 'lwc';

const DIRECTION_UP = 'up';
const DIRECTION_DOWN = 'down';

export default class MentionsBar extends LightningElement {
    @api count = 0;
    @api maxCount = 100;
    @api trendDirection = '';
    @api trendValue = '';

    get fillStyle() {
        const max = this.maxCount > 0 ? this.maxCount : 1;
        const value = Math.max(0, Math.min(this.count, max));
        const pct = (value / max) * 100;
        return `width: ${pct}%;`;
    }

    get hasTrend() {
        return this.trendDirection === DIRECTION_UP || this.trendDirection === DIRECTION_DOWN;
    }

    get trendIcon() {
        return this.trendDirection === DIRECTION_UP ? 'utility:arrowup' : 'utility:arrowdown';
    }

    get trendClass() {
        const base = 'mentions-bar__trend';
        if (this.trendDirection === DIRECTION_UP) {
            return `${base} mentions-bar__trend_up`;
        }
        if (this.trendDirection === DIRECTION_DOWN) {
            return `${base} mentions-bar__trend_down`;
        }
        return base;
    }
}
