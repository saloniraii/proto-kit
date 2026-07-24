import { LightningElement, track } from 'lwc';
import { saveUserProfile, startProvisioning } from 'demo/demoConfig';
import { navigate } from '../../../router';
// The "← Menu" affordance is rendered via the shared ui-back-to-menu component
// (imported implicitly by template usage) so its treatment stays identical
// across every demo.

/**
 * page-signup — Demo 1 sign-up, an exact UI mirror of the live Salesforce
 * Starter Suite trial page (starter-suite-v2). Rendered chromeless (no CRM
 * rail/header): a cloud logo, the "Get Salesforce free for 30 days." hero, a
 * single centered card (First name / Last name / Job title + a full-width
 * "Next" button), a floating phone button, and the navy locale/legal footer.
 *
 * The back end doesn't run — this only mirrors the UI. Pressing "Next":
 *   1. writes { firstName, lastName, fullName, … } to proto-kit-user-profile
 *      (saveUserProfile) — the coworker greeting reads firstName from here, so
 *      the name flows through to the end-of-Demo-1 payoff;
 *   2. kicks off background provisioning (startProvisioning);
 *   3. drops the user into the product at Home while "Setting up AI…" runs.
 *
 * A subtle "← Menu" affordance (top-left) returns to the prototype menu, matching
 * the other two demos.
 */
export default class Signup extends LightningElement {
    @track form = {
        firstName: '',
        lastName: '',
        jobTitle: '',
    };

    handleFieldChange(event) {
        const { field } = event.target.dataset;
        if (!field) return;
        this.form = { ...this.form, [field]: event.detail.value };
    }

    handleNext() {
        // The live page validates, but the prototype accepts any input so a
        // presenter is never blocked. Fall back to the demo identity when the
        // name fields are left blank so the greeting still has something to say.
        const firstName = this.form.firstName.trim() || 'Alex';
        const lastName = this.form.lastName.trim() || 'Rivera';
        const fullName = `${firstName} ${lastName}`.trim();
        // 1) Persist identity so the coworker greeting says "Hi, <firstName>".
        saveUserProfile({ ...this.form, firstName, lastName, fullName });
        // 2) Begin background provisioning (status pill picks this up).
        startProvisioning();
        // 3) Drop into the product at Home while "Setting up AI…" runs.
        navigate('/');
    }
}
