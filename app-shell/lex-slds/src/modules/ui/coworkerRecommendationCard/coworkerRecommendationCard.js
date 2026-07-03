import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-recommendation-card — the "propose a plan" beat that sits between
 * the interview (diagnostic + context callout) and the composed plan card.
 *
 * Grounding (vault 11 + vault 15): the reference shows a short recommendation
 * turn after the interview — "Based on what you told me, I'll propose a plan…" —
 * with an accept / adjust choice. Content is derived from the captured answers
 * (data/coworkerRecommendation.getRecommendation) so it reads as reasoned, not
 * scripted. The two CTAs emit bubbling+composed events the viewport listens for:
 *   - accept → compose + present the plan (the normal path).
 *   - adjust → a light acknowledgement (the plan is still shown; "adjust" is a
 *     conversational affordance, not a re-interview, in this prototype).
 *
 * @api recommendation { headline, rationale, what, why, path, acceptLabel, adjustLabel }
 * Emits (bubbles+composed): recommendationaccept, recommendationadjust.
 */
export default class CoworkerRecommendationCard extends LightningElement {
    _rec = {};

    @api
    get recommendation() {
        return this._rec;
    }
    set recommendation(val) {
        this._rec = val || {};
    }

    get headline() {
        return this._rec.headline || '';
    }
    get rationale() {
        return this._rec.rationale || '';
    }
    get what() {
        return this._rec.what || '';
    }
    get why() {
        return this._rec.why || '';
    }
    get path() {
        return this._rec.path || '';
    }
    get acceptLabel() {
        return this._rec.acceptLabel || 'This works — let’s go';
    }
    get adjustLabel() {
        return this._rec.adjustLabel || 'I want to adjust this plan';
    }

    handleAccept() {
        this.dispatchEvent(new CustomEvent('recommendationaccept', { bubbles: true, composed: true }));
    }

    handleAdjust() {
        this.dispatchEvent(new CustomEvent('recommendationadjust', { bubbles: true, composed: true }));
    }
}
