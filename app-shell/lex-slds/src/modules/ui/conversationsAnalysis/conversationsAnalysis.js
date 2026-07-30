import { LightningElement, api } from 'lwc';

/**
 * Conversations Analysis. A quality readout for the copy the agents are
 * sending on one channel: an overall score ring over a list of writing
 * checks, each expanding to explain its own rating.
 *
 * Every check carries the share of conversations that cleared it, and
 * both the ring and the rating pill derive from that share, so the
 * headline number can never disagree with the rows beneath it.
 *
 * Sits beside the funnel and health donut in the Overview engagement
 * row, which means it inherits that row's height. The check list scrolls
 * rather than pushing the row taller when a row is expanded.
 */

const RATING_BANDS = [
    { min: 85, label: 'Good' },
    { min: 75, label: 'Pass' },
    { min: 55, label: 'Moderate' },
    { min: 0, label: 'Poor' }
];

const RATING_TONE = {
    Good: 'good',
    Pass: 'good',
    Moderate: 'moderate',
    Poor: 'poor'
};

// Ring geometry. Drawn in a 120-unit box and rotated so the arc starts
// at twelve o'clock.
const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function ratingFor(pass) {
    return RATING_BANDS.find((band) => pass >= band.min).label;
}

export default class ConversationsAnalysis extends LightningElement {
    @api title = 'Conversations Analysis';
    /** How many conversations were re-scored to produce these numbers. */
    @api scored = 0;
    /** `[{ key, label, pass, detail }]`, where `pass` is a percentage. */
    @api criteria = [];

    _expandedKey = null;
    _scrollIntoView = null;

    get hasCriteria() {
        return Array.isArray(this.criteria) && this.criteria.length > 0;
    }

    get score() {
        if (!this.hasCriteria) return 0;
        const total = this.criteria.reduce((sum, c) => sum + c.pass, 0);
        return Math.round(total / this.criteria.length);
    }

    get scoreLabel() {
        return `${this.score}%`;
    }

    get dashArray() {
        const arc = (this.score / 100) * RING_CIRCUMFERENCE;
        return `${arc} ${RING_CIRCUMFERENCE - arc}`;
    }

    get caption() {
        const count = this.hasCriteria ? this.criteria.length : 0;
        return `Mean of ${count} writing checks across ${Number(this.scored).toLocaleString()} conversations.`;
    }

    get rows() {
        if (!this.hasCriteria) return [];
        return this.criteria.map((check) => {
            const rating = ratingFor(check.pass);
            const isExpanded = this._expandedKey === check.key;
            return {
                ...check,
                rating,
                ratingClass: `ca-rating ca-rating_${RATING_TONE[rating]}`,
                passLabel: `${check.pass}% of conversations cleared this check`,
                isExpanded,
                chevron: isExpanded ? 'utility:chevrondown' : 'utility:chevronright'
            };
        });
    }

    handleToggle(event) {
        const key = event.currentTarget?.dataset?.key;
        if (!key) return;
        const opening = this._expandedKey !== key;
        this._expandedKey = opening ? key : null;
        // Opening the last check would otherwise put its detail below the
        // list's scroll line, so the chevron flips and nothing appears.
        if (opening) this._scrollIntoView = key;
    }

    renderedCallback() {
        const key = this._scrollIntoView;
        if (!key) return;
        this._scrollIntoView = null;
        const detail = this.template.querySelector(
            `.ca-check[data-key="${key}"] .ca-check__detail`
        );
        if (detail) detail.scrollIntoView({ block: 'nearest' });
    }
}
