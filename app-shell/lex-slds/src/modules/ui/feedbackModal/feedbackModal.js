import { api } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * ui-feedback-modal — reproduces SentOS sentos_common/feedbackModal
 * ("Share feedback"). Opened imperatively:
 *   FeedbackModal.open({ size: 'small', label: 'Share feedback' })
 *
 * Grounded (codesearch core-264, sentos_common/feedbackModal.ts + sentos.xml):
 * - Ships ZERO css — stock lightning/modal + lightning-checkbox-group +
 *   lightning-textarea + SLDS-2 defaults. We deliberately author no .css here.
 * - Strings are the REAL 264 labels (the Figma node 1550-101505 is a generic
 *   "[CHANGE THIS PER USER FLOW]" placeholder — ignored).
 * - Enablement rule (verbatim): BOTH Submit and the "Anything Else?" textarea
 *   are enabled only once at least one checkbox is selected. Typing is gated on
 *   selection, never the reverse.
 * - Submit → close({ selectedOptions, additionalDetails }); Cancel/X → close(null).
 *   The caller (coworkerViewport) shows the "Feedback Received" success toast.
 */
const OPTIONS = [
    { label: "Search results weren't relevant", value: 'results_relevance' },
    { label: "It didn't work how I expected", value: 'unexpected_behavior' },
    { label: 'It was slow', value: 'slow' },
    { label: "It didn't have a feature I wanted", value: 'feature_request' },
    { label: 'Other', value: 'other' },
];

export default class FeedbackModal extends LightningModal {
    @api introText =
        "Before you go, help us improve. Our product team reads every submission, but won't respond directly.";
    @api submitButtonLabel = 'Submit';

    question = 'What could be better? Select all that apply.';
    options = OPTIONS;
    selectedOptions = [];
    additionalDetails = '';

    get isSubmitDisabled() {
        return this.selectedOptions.length === 0;
    }

    get isAdditionalDetailsDisabled() {
        return this.selectedOptions.length === 0;
    }

    handleOptionChange(event) {
        // Reassign a new array so the getters re-evaluate reactively.
        this.selectedOptions = [...event.detail.value];
    }

    handleDetailsChange(event) {
        this.additionalDetails = event.detail.value;
    }

    handleCancel() {
        this.close(null);
    }

    handleSubmit() {
        if (this.isSubmitDisabled) return;
        this.close({
            selectedOptions: this.selectedOptions,
            additionalDetails: this.additionalDetails,
        });
    }
}
