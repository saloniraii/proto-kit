import { LightningElement, api } from 'lwc';

/**
 * In Progress Call — a standalone banner for a call that is happening right
 * now, shown between the Call Library page header and the data table. It is
 * intentionally outside the table because an in-progress call is handled
 * differently from historical/upcoming rows (join/record actions live here).
 *
 * Two recording states are supported via the `recording` prop:
 *   - recording (default) : green "Recording In Progress" badge, "Join call".
 *   - not recording       : neutral "Not Recording" badge, plus an
 *                           "Invite Notetaker" secondary CTA left of "Join
 *                           call" (the system knows no bot is capturing yet).
 *
 * @api call-time     : formatted start time, e.g. "May 26, 2026 10:30 AM"
 * @api call-title    : call name, e.g. "Team Daily Sync (Insights team)"
 * @api related-label : Related Record link text, e.g. "Vandelay Industries"
 * @api participants  : Participants link text, e.g. "Ryan Fox + 5 others"
 * @api recording     : boolean — is a notetaker already capturing this call?
 * @api meeting-link          : call join URL (used to prefill the invite modal)
 * @api participant-emails    : array of attendee emails (prefills the modal)
 */
export default class InProgressCall extends LightningElement {
    @api callTime = 'May 26, 2026 10:30 AM';
    @api callTitle = 'Team Daily Sync (Insights team)';
    @api relatedLabel = 'Vandelay Industries';
    @api participants = 'Ryan Fox + 5 others';
    @api recording = false;
    @api meetingLink = '';
    @api participantEmails;

    get isRecording() {
        return this.recording === true || this.recording === 'true';
    }

    get badgeLabel() {
        return this.isRecording ? 'Recording In Progress' : 'Not Recording';
    }

    get badgeClass() {
        return this.isRecording ? 'ipc__badge' : 'ipc__badge ipc__badge_muted';
    }

    // The Invite Notetaker secondary CTA only appears when nothing is
    // capturing the call yet.
    get showInvite() {
        return !this.isRecording;
    }

    handleJoinCall() {
        this.dispatchEvent(new CustomEvent('joincall', { bubbles: true, composed: true }));
    }

    // Only shown when not recording — asks the page to open the invite modal,
    // prefilled with this call's details.
    handleInviteNotetaker() {
        this.dispatchEvent(
            new CustomEvent('invitenotetaker', {
                bubbles: true,
                composed: true,
                detail: {
                    meetingLink: this.meetingLink,
                    meetingTitle: this.callTitle,
                    participants: this.participantEmails
                }
            })
        );
    }

    // Related Record / Participants are demo links — don't navigate.
    handleLinkClick(event) {
        event.preventDefault();
    }
}
