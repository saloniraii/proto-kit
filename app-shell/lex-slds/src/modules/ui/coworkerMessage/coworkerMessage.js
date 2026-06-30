import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-message — one conversation bubble. Reproduces SentOS bubble
 * vocabulary (codesearch-coworker-264 §2b, prior-prototype §6.1):
 *  - user: right-aligned, blue-95 bg, max-width 67%, sharp top-right corner.
 *  - agent: transparent (no fill), full width, sparkle-led where titled.
 *
 * Pure presentational. @api role ('agent'|'user'), @api text.
 */
export default class CoworkerMessage extends LightningElement {
    @api role = 'agent';
    @api text = '';

    get isUser() {
        return this.role === 'user';
    }

    get isAgent() {
        return this.role !== 'user';
    }

    get rowClass() {
        return this.isUser
            ? 'coworker-msg-row coworker-msg-row_user'
            : 'coworker-msg-row coworker-msg-row_agent';
    }

    get bubbleClass() {
        return this.isUser
            ? 'coworker-bubble coworker-bubble_user'
            : 'coworker-bubble coworker-bubble_agent';
    }
}
