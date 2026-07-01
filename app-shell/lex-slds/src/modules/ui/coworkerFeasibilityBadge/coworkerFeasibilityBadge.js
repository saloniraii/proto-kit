import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-feasibility-badge — a small pill annotating a component's HXL
 * renderability (and, where relevant, its backing-primitive maturity). Shown
 * ONLY when the global "show feasibility" toggle is on (the parent passes the
 * feasibility object only in that mode). Verdicts are grounded in the
 * codesearch catalogue (vault 14) via data/coworkerFeasibility.
 *
 * @api feasibility  { renderLabel, tone, maturity, note, primitive } from
 *                   getFeasibility(key). Falsy → renders nothing.
 */
export default class CoworkerFeasibilityBadge extends LightningElement {
    @api feasibility;

    get show() {
        return !!this.feasibility;
    }

    get pillClass() {
        const tone = this.feasibility?.tone || 'ok';
        return `feas-badge feas-badge_${tone}`;
    }

    get label() {
        return this.feasibility?.renderLabel || '';
    }

    /** Tooltip: the renderability note + the backing primitive + maturity. */
    get tooltip() {
        const f = this.feasibility;
        if (!f) return '';
        const parts = [f.note];
        if (f.primitive) parts.push(`Primitive: ${f.primitive}`);
        if (f.maturity) parts.push(`Maturity: ${f.maturity}`);
        return parts.filter(Boolean).join(' — ');
    }

    get hasMaturity() {
        return !!this.feasibility?.maturity;
    }

    get maturityLabel() {
        return this.feasibility?.maturity || '';
    }
}
