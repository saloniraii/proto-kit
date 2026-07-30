import { api } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * review-conversations-modal — full "View all N" modal opened from the
 * Conversations card in workmodeView.
 *
 * Extends `lightning/modal` (per the app-shell/lex-slds/AGENTS.md rule
 * that modals extend lightning/modal, following `ui/demoModal` +
 * `ui/sankeyModal` as references).
 *
 * Opened imperatively:
 *   ReviewConversationsModal.open({
 *       size: 'large',
 *       label: 'Review Agent-Drafted Emails',
 *       totalCount: 47
 *   });
 *
 * The `totalCount` from the caller drives EVERY counter in the modal —
 * the left "Displaying N of N conversations" label, the left-rail list
 * length, and the right-pane pagination — so the number matches the
 * signal's KPI value on the Conversations card.
 */

// Right-pane detail library — mixed email + chat samples. Individual
// list items rotate through these templates so the modal only needs to
// hand-author a handful of conversation shapes even when the caller
// passes totalCount=47+.
const CONVERSATION_DETAILS = [
    {
        mode: 'email',
        score: 43,
        subject: 'Judy, Let\'s reconnect',
        bodyParagraphs: [
            'Hi Judy,',
            'We\'re excited about the potential to collaborate with Salesforce in the chemicals industry. At Cyberdine Sys, we believe our advanced cloud computing technology could be a great asset to your operations.',
            'Could we schedule a time to discuss how Cyberdine Sys can assist Salesforce? We look forward to your response.',
            'Sent by Cyberdyne Systems\' Agentforce Digital Agent.\nTo opt out of future emails, reply \'Opt out.\'',
            'This message (and any associated files) may contain confidential and/or privileged information. If you are not the intended recipient or authorized to receive this for the intended recipient, you must not use, copy, disclose or take any action based on this message or any information herein.'
        ]
    },
    {
        mode: 'chat',
        score: 43,
        turns: [
            { role: 'user',  text: 'Do we have a better model for a similar wind speed?', at: '9:03:04 AM' },
            { role: 'agent', text: 'Yes, we have the following options catering to different outputs and similar cut-in speeds:\nTurbineAP-CX999D: Generates 5 kW with a cut-in speed of 2.5 m/s (5.6 mph).\nTurbineAP-PC650LC: Generates 1 kW Vertical Axis Wind Turbine with a cut-in speed of 4.5 m/s (10 mph).\n\nSources:\nEnergy Solutions Public Catalogue', at: '09:03:24 AM' },
            { role: 'user',  text: 'How does this compare with its competitor Bornay Wind 25.3+ which costs lesser with similar specs?', at: '9:03:04 AM' },
            { role: 'agent', text: 'Most certainly, we\'d be glad to help with this. An Agent will join now, who will help you with with this request.', at: 'Responded in 829 ms' }
        ],
        endedBy: 'User',
        endedAt: '09:07:22 AM'
    },
    {
        mode: 'email',
        score: 72,
        subject: 'Following up on our conversation last week',
        bodyParagraphs: [
            'Hi Aria,',
            'Thanks for taking the time to chat last week about your team\'s cloud infrastructure needs. Based on our discussion, I wanted to share a brief proposal outlining how we can help your team scale operations.',
            'Let me know a time that works for a follow-up call in the next two weeks.'
        ]
    },
    {
        mode: 'chat',
        score: 58,
        turns: [
            { role: 'user',  text: 'Do you have anything similar to the SmartGrid 7000?', at: '11:04:18 AM' },
            { role: 'agent', text: 'We do — the CX-8500 has comparable specs at a lower price point. Would you like a spec sheet?', at: '11:04:29 AM' },
            { role: 'user',  text: 'Yes please.', at: '11:04:52 AM' }
        ],
        endedBy: 'User',
        endedAt: '11:05:38 AM'
    }
];

// Rotated pools for programmatic list generation. Each list item's
// (title, name, timeAgo) is derived from its index so the same input
// produces the same list every render.
const TITLE_POOL = [
    'Hidden Pricing',
    'Judy Smith',
    'Aria Follow-up',
    'Michael Chen',
    'Olivia Davis',
    'Turbine RFQ',
    'Discount Ask',
    'Contract Renewal'
];
const NAME_POOL = [
    'Olivia Davis',
    'Michael Chen',
    'Sarah Bennett',
    'Judy Smith',
    'Aria Singh',
    'Marcus Lee'
];
// Score reads as a stock SLDS badge, themed by band rather than by a
// hand-picked fill: under 50 is failing, under 70 needs attention, the
// rest is passing.
function scoreBadgeClass(score) {
    if (score < 50) return 'slds-badge slds-theme_error rcm-log__score';
    if (score < 70) return 'slds-badge slds-theme_warning rcm-log__score';
    return 'slds-badge slds-theme_success rcm-log__score';
}

const TIME_AGO_POOL = [
    '1hr ago',
    '2hr ago',
    '1 day ago',
    '2 days ago',
    '3 days ago',
    '1 week ago',
    '2 weeks ago',
    '1 month ago'
];

export default class ReviewConversationsModal extends LightningModal {
    /** Total conversation count — the number that must match the
     * "View all N" link in the source card. Drives the list length,
     * "Displaying N of N" label, and pagination denominator. */
    @api totalCount = 42;

    /** Cursor into the generated list (0..totalCount - 1). Advanced by
     * both the left-rail item clicks AND the session-log pager. */
    _selectedIndex = 0;

    // ── List (generated once per totalCount change) ──────────────

    _cachedListItems = null;
    _cachedForCount = null;
    get listItemsBase() {
        const count = Math.max(1, this.totalCount || 1);
        if (this._cachedForCount !== count) {
            this._cachedForCount = count;
            this._cachedListItems = Array.from({ length: count }, (_, i) => ({
                id: `l-${i + 1}`,
                selectionIndex: i,
                title: TITLE_POOL[i % TITLE_POOL.length],
                name: NAME_POOL[i % NAME_POOL.length],
                timeAgo: TIME_AGO_POOL[i % TIME_AGO_POOL.length],
                detailIndex: i % CONVERSATION_DETAILS.length
            }));
        }
        return this._cachedListItems;
    }

    handleClose() {
        this.close();
    }

    // ── Left rail ────────────────────────────────────────────────

    get listItems() {
        return this.listItemsBase.map((item) => ({
            ...item,
            metaLabel: `${item.name} · ${item.timeAgo}`,
            className:
                item.selectionIndex === this._selectedIndex
                    ? 'rcm-list__item rcm-list__item_selected'
                    : 'rcm-list__item'
        }));
    }

    get displayingLabel() {
        const total = this.listItemsBase.length;
        return `Displaying ${total} of ${total} conversations`;
    }

    handleListItemClick(event) {
        const idx = Number.parseInt(event.currentTarget.dataset.index, 10);
        if (Number.isFinite(idx)) this._selectedIndex = idx;
    }

    // ── Right pane ────────────────────────────────────────────────

    get currentDetail() {
        const item = this.listItemsBase[this._selectedIndex] ||
            this.listItemsBase[0];
        const raw = CONVERSATION_DETAILS[item.detailIndex] ||
            CONVERSATION_DETAILS[0];
        const emailParagraphs = raw.mode === 'email'
            ? raw.bodyParagraphs.map((text, i) => ({ key: `p-${i}`, text }))
            : [];
        const chatTurns = raw.mode === 'chat'
            ? raw.turns.map((t, i) => ({
                  ...t,
                  key: `t-${i}`,
                  isAgent: t.role === 'agent',
                  isUser: t.role === 'user',
                  rowClass:
                      t.role === 'agent'
                          ? 'rcm-chat__row rcm-chat__row_agent'
                          : 'rcm-chat__row rcm-chat__row_user',
                  bubbleClass:
                      t.role === 'agent'
                          ? 'rcm-chat__bubble rcm-chat__bubble_agent'
                          : 'rcm-chat__bubble rcm-chat__bubble_user',
                  authorLabel:
                      t.role === 'agent'
                          ? 'Agentforce Agent'
                          : 'User'
              }))
            : [];
        return {
            ...raw,
            isEmail: raw.mode === 'email',
            isChat: raw.mode === 'chat',
            scoreLabel: `${raw.score}%`,
            scoreBadgeClass: scoreBadgeClass(raw.score),
            emailParagraphs,
            chatTurns,
            endedLabel:
                raw.mode === 'chat'
                    ? `Chat ended by ${raw.endedBy} · ${raw.endedAt}`
                    : ''
        };
    }

    get paginationLabel() {
        return `${this._selectedIndex + 1} of ${this.listItemsBase.length}`;
    }

    get isFirstDetail() {
        return this._selectedIndex <= 0;
    }

    get isLastDetail() {
        return this._selectedIndex >= this.listItemsBase.length - 1;
    }

    handlePrev() {
        if (this._selectedIndex > 0) this._selectedIndex -= 1;
    }

    handleNext() {
        if (this._selectedIndex < this.listItemsBase.length - 1) {
            this._selectedIndex += 1;
        }
    }
}
