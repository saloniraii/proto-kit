import { LightningElement, api } from 'lwc';

/**
 * ui-onboarding-step-card — the polymorphic step renderer (03 §2.2, §8.4).
 * Renders a step's detected-context card + CTA (skill-directive / a4s-invoke),
 * the SentOS chatMessageCard idiom (sparkles header, body, action).
 *
 * HXL-honesty (standing rule — 07-extend-hxl-feasibility.md): every interactive
 * affordance here is a **Button**, the only interactive primitive the HXL
 * Desktop allowlist supports (Text/Callout/Image/Divider/Card/List/ListItem/
 * Button). We deliberately do NOT use `lightning-input type="toggle"` — a Switch
 * is Out-of-Scope on Desktop HXL. Consent is therefore modeled the way real HXL
 * models it: the agent proposes, the user taps an **Authorize** Button, that
 * fires back to the agent (valuesubmit), and the agent re-renders with the next
 * action unlocked. Here we simulate that re-render locally by un-gating the CTA.
 *
 * @api step  the play step ({id, kind, label, description, detectedContext,
 *            ctaLabel, skillName, requiresNodeId, form?}).
 * @api state lifecycle ('not_started'|'in_progress'|'complete'|'skipped').
 * @api busy  true while the skill is executing (CTA → spinner, disabled).
 *
 * Emits: 'cta' { stepId } when the primary CTA fires; 'skip' { stepId };
 *        'authorize' { stepId } when the consent Button is tapped.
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

    // -- go-config form (rendered as a read-only List — HXL-legal) ---------
    get configFieldLabel() {
        return (this._step.form && this._step.form.fieldLabel) || null;
    }

    get configOptions() {
        return (this._step.form && this._step.form.options) || [];
    }

    // -- inline consent (skill-directive steps that need authorization first) --
    // HXL Desktop has no Switch/Checkbox — consent is a Button that fires back to
    // the agent. We track the granted state locally to simulate the agent's
    // re-render (Authorize Button disappears, CTA un-gates).
    consentGranted = false;

    get consent() {
        return this._step.consent || null;
    }

    get hasConsent() {
        return !!this.consent;
    }

    /** Show the Authorize Button only while consent is required and ungranted. */
    get showAuthorize() {
        return this.hasConsent && !this.consentGranted;
    }

    /** Label for the consent Button (falls back to a sensible default). */
    get authorizeLabel() {
        return (this.consent && this.consent.buttonLabel) || 'Authorize';
    }

    handleAuthorize() {
        if (!this.hasConsent || this.consentGranted) return;
        this.consentGranted = true;
        // Fire back to the agent (the HXL valuesubmit → agent re-render loop).
        this.dispatchEvent(new CustomEvent('authorize', {
            detail: { stepId: this._step.id },
            bubbles: true,
            composed: true,
        }));
    }

    /** When consent is required, the CTA is gated until the Button is tapped. */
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
