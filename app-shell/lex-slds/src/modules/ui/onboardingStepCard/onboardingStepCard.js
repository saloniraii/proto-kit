import { LightningElement, api } from 'lwc';

/**
 * ui-onboarding-step-card — the polymorphic step renderer (03 §2.2, §8.4).
 * Renders a step's detected-context card + CTA (skill-directive / a4s-invoke),
 * the SentOS chatMessageCard idiom (sparkles header, body, action). The
 * skill-directive kind is built fully (the EAC+ECI flow); go-config renders an
 * inline LBC toggle/consent (the Email-Auth dependency sub-step, §8.4).
 *
 * @api step  the play step ({id, kind, label, description, detectedContext,
 *            ctaLabel, skillName, requiresNodeId, form?}).
 * @api state lifecycle ('not_started'|'in_progress'|'complete'|'skipped').
 * @api busy  true while the skill is executing (CTA → spinner, disabled).
 *
 * Emits: 'cta' { stepId } when the primary CTA fires; 'skip' { stepId }.
 */
export default class OnboardingStepCard extends LightningElement {
    _step = {};
    @api state = 'not_started';
    @api busy = false;

    @api
    get step() {
        return this._step;
    }
    set step(val) {
        this._step = val || {};
    }

    get ctx() {
        return this._step.detectedContext || null;
    }

    get hasContext() {
        return !!this.ctx;
    }

    get ctaLabel() {
        return this._step.ctaLabel || 'Continue';
    }

    get isComplete() {
        return this.state === 'complete';
    }

    get isActionable() {
        return !this.isComplete && !this.busy;
    }

    get isGoConfig() {
        return this._step.kind === 'go-config';
    }

    // -- inline consent (skill-directive steps that need authorization first) --
    consentGranted = false;

    get consent() {
        return this._step.consent || null;
    }

    get hasConsent() {
        return !!this.consent;
    }

    handleConsentChange(event) {
        this.consentGranted = event.target.checked;
    }

    /** When a consent toggle is present, the CTA is gated until it's granted. */
    get ctaDisabled() {
        return this.hasConsent && !this.consentGranted;
    }

    get badge() {
        return this._step.badge;
    }

    get cardClass() {
        return this.isComplete
            ? 'step-card step-card_complete'
            : 'step-card';
    }

    handleCta() {
        if (!this.isActionable || this.ctaDisabled) return;
        this.dispatchEvent(new CustomEvent('cta', {
            detail: { stepId: this._step.id },
            bubbles: true,
            composed: true,
        }));
    }

    handleSkip() {
        this.dispatchEvent(new CustomEvent('skip', {
            detail: { stepId: this._step.id },
            bubbles: true,
            composed: true,
        }));
    }
}
