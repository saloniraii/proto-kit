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

    // Instant tooltip visibility — driven by mouseenter/focus (no OS hover
    // debounce, unlike the native title= attribute).
    tipOpen = false;

    get show() {
        return !!this.feasibility;
    }

    handleTipShow() {
        this.tipOpen = true;
    }
    handleTipHide() {
        this.tipOpen = false;
    }

    get pillClass() {
        const tone = this.feasibility?.tone || 'ok';
        return `feas-badge feas-badge_${tone}`;
    }

    get label() {
        return this.feasibility?.renderLabel || '';
    }

    /**
     * Tooltip: the pre-composed two-axis blurb from data/coworkerFeasibility
     * (render-axis explanation + provenance explanation + specific grounding note
     * + primitive). Falls back to assembling from parts for older shapes.
     */
    get tooltip() {
        const f = this.feasibility;
        if (!f) return '';
        if (f.tooltip) return f.tooltip;
        const parts = [f.note];
        if (f.primitive) parts.push(`Primitive: ${f.primitive}`);
        if (f.maturityLabel) parts.push(f.maturityLabel);
        return parts.filter(Boolean).join(' — ');
    }

    get hasMaturity() {
        return !!this.feasibility?.maturityLabel;
    }

    /** The provenance chip label (Shipping / Shipping·gated / Committed / Proposed). */
    get maturityLabel() {
        return this.feasibility?.maturityLabel || '';
    }
}
