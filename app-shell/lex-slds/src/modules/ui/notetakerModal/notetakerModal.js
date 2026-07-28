import { api, track } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * Invite Notetaker — dialog for sending the recording bot into a call.
 *
 * Opened imperatively:
 *   const result = await NotetakerModal.open({
 *     size: 'small',
 *     label: 'Invite Notetaker',
 *     meetingLink: '',            // optional prefill
 *     meetingTitle: '',           // optional prefill
 *     participants: ['a@b.com'],  // optional prefill (array of emails)
 *   });
 * Resolves to { meetingLink, meetingTitle, participants } on submit,
 * or undefined if dismissed.
 *
 * Launched from the page-level CTA with no prefill; launched from the
 * In Progress Call banner (not-recording state) with the call's details
 * prepopulated.
 */
export default class NotetakerModal extends LightningModal {
    @api meetingLink = '';
    @api meetingTitle = '';
    // Accepts an array of email strings to seed the participant pills.
    @api participants;

    @track linkValue = '';
    @track titleValue = '';
    @track emailValue = '';
    @track participantList = [];

    connectedCallback() {
        this.linkValue = this.meetingLink || '';
        this.titleValue = this.meetingTitle || '';
        if (Array.isArray(this.participants)) {
            this.participantList = this.participants.map((email, i) => ({
                id: `p-${i}`,
                email
            }));
        }
    }

    get pills() {
        return this.participantList;
    }

    get hasParticipants() {
        return this.participantList.length > 0;
    }

    get isAddDisabled() {
        return !this._isValidEmail(this.emailValue);
    }

    // Submit needs a meeting link and at least one participant.
    get isSubmitDisabled() {
        return !this.linkValue.trim() || this.participantList.length === 0;
    }

    handleLinkChange(event) {
        this.linkValue = event.target.value;
    }

    handleTitleChange(event) {
        this.titleValue = event.target.value;
    }

    handleEmailChange(event) {
        this.emailValue = event.target.value;
    }

    // Enter in the email field adds the participant rather than submitting.
    handleEmailKeydown(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.handleAddParticipant();
        }
    }

    handleAddParticipant() {
        const email = this.emailValue.trim();
        if (!this._isValidEmail(email)) return;
        // Skip duplicates (case-insensitive).
        const exists = this.participantList.some(
            (p) => p.email.toLowerCase() === email.toLowerCase()
        );
        if (!exists) {
            this.participantList = [
                ...this.participantList,
                { id: `p-${Date.now()}`, email }
            ];
        }
        this.emailValue = '';
    }

    handleRemoveParticipant(event) {
        const id = event.currentTarget.dataset.id;
        this.participantList = this.participantList.filter((p) => p.id !== id);
    }

    handleCancel() {
        this.close();
    }

    handleSubmit() {
        if (this.isSubmitDisabled) return;
        this.close({
            meetingLink: this.linkValue.trim(),
            meetingTitle: this.titleValue.trim(),
            participants: this.participantList.map((p) => p.email)
        });
    }

    _isValidEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((value || '').trim());
    }
}
