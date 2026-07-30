import { LightningElement, api } from 'lwc';

/**
 * ui-conversationPanel — right-side card that shows a selected cluster's
 * Actions and Conversations. Opened from the Optimize tab when a row's
 * Conversations badge is clicked.
 *
 * Structure:
 *   header:        orange icon chip + cluster name + "Cluster" subtitle +
 *                  bare close (X)
 *   search:        "Ask anything about this cluster..." (SLDS input, pill)
 *   tabs:          Actions | Conversations
 *   body (Actions):       2×2 facts grid + agent activity list
 *   body (Conversations): a single conversation card (chat or email) with
 *                         prev/next pagination through the mock list.
 *
 * Payload shape:
 *   { id, clusterName, category, convCount, facts: {...} }
 *
 * Emits `panelclose` on the close button.
 */

// Status badge tone per cluster state (bottom-right facts cell). Active
// uses the filled-blue pill from the mock; other states keep their
// semantic tones (warning / success / neutral).
const STATE_BADGE = {
    active:    'slds-badge cp-fact__badge cp-fact__badge_blue',
    emerging:  'slds-badge cp-fact__badge cp-fact__badge_warning',
    fixed:     'slds-badge cp-fact__badge cp-fact__badge_success',
    dismissed: 'slds-badge cp-fact__badge cp-fact__badge_neutral'
};

// Activity items. Each item carries its own status tone (badge + icon classes)
// so a list can freely mix completed and pending items. Current mock shows the
// "none completed" state — all three items are Awaiting review.
const PENDING_STATUS = {
    statusText: 'Awaiting review',
    statusIcon: 'utility:clock',
    statusClass: 'slds-badge cp-activity__status cp-activity__status_pending',
    statusIconClass: 'cp-activity__status-icon cp-activity__status-icon_pending'
};

const ACTIVITY_ITEMS = [
    {
        id: 'a-1',
        recordLabel: 'Tech Labs - Add-On Business...',
        timestamp: 'Today at 10:37 AM',
        title: 'Update Amount',
        ...PENDING_STATUS
    },
    {
        id: 'a-2',
        recordLabel: 'Displaytech 3888 - Add-On B...',
        timestamp: 'Today at 10:37 AM',
        title: 'Create a Competitor',
        ...PENDING_STATUS
    },
    {
        id: 'a-3',
        recordLabel: 'Haven Enterprises 4838 - Ne...',
        timestamp: 'Today at 10:37 AM',
        title: 'Schedule a Follow-Up Meeting',
        ...PENDING_STATUS
    }
];

// Agent-suggested action cards shown in the Actions tab. Each entry can
// carry EITHER a `valueChange` (rendered as "from → to" with the new value
// highlighted teal — see mock: "$618,822.00 to $628,822.00") OR a
// free-text `description`, plus a shared `rationale` block below.
const ACTION_CARDS = [
    {
        id: 'ac-1',
        source: 'Agentforce',
        date: '11/30/2024',
        title: 'Increase Amount',
        valueChange: { from: '$618,822.00', to: '$628,822.00' },
        rationale:
            'In a recent call with Amanda L, the TechSpeed team began discussing budgets and terms for an implementation unique to their needs. This will likely require follow up discussions.',
        sourcesCount: 2
    },
    {
        id: 'ac-2',
        source: 'Agentforce',
        date: '11/30/2024',
        title: 'Update Stage',
        valueChange: { from: 'Proposal', to: 'Negotiation' },
        rationale:
            'In a recent call with Amanda L., the TechSpeed team indicated interest in implementation support for an additional $10,000. Susan B is looking into whether we can provide a discount. This deal seems likely to move forward regardless of securing approval for the discount.',
        sourcesCount: 2
    },
    {
        id: 'ac-3',
        source: 'Agentforce',
        date: '11/30/2024',
        title: 'Update Next Step',
        description:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla eget nisi velit. Ut auctor interdum ipsum, in euismod purus sagittis non. Donec eget felis libero. Integer et ante quis odio sollicitudin cursus non sit amet nunc. Suspendisse euismod sapien eu purus.',
        rationale:
            'Laura H expressed interest in seeing successful implementations. Send a curated set of case studies and a thank-you message for her time.',
        sourcesCount: 3
    }
];

// Conversations shown one-at-a-time in the Conversations tab, with prev/next
// pagination. `mode` selects the render path ('email' | 'chat'). Each item
// carries a `feedback` array of short quoted reactions (name + quote); these
// render as snippet cards under the primary conversation content — no
// avatar image asset required, we render a colored initials chip.
const CONVERSATIONS = [
    {
        id: 'c-1',
        mode: 'email',
        score: 43,
        typeLabel: 'Email',
        subject: 'Tom, Let\'s Explore a Partnership with Cyberdine Sys!',
        from: 'judy@wilikihanatest.com',
        to: 'judy.smith@acme.com',
        bodyText:
            'Hi Judy,\n\nWe\'re excited about the potential to collaborate with Salesforce in the chemicals industry. At Cyberdine Sys, we believe our advanced cloud computing technology could be a great asset to your operations.\n\nAs Cyberdine Sys\'s Digital Agent, I\'m Michael, and we are keen to understand how we can support your goals and enhance your technological capabilities.\n\nCould we schedule a time to discuss how Cyberdine Sys can assist Salesforce? We look forward to your response.\n\nSent by Cyberdyne Systems\' Agentforce Digital Agent.\nTo opt out of future emails, reply \'Opt out.\'\n\nThis message (and any associated files) may contain',
        feedback: [
            {
                name: 'Markus Kim',
                quote:
                    'First email is doing a discovery call\'s job. I want something I can send in 10 seconds.'
            },
            {
                name: 'Priya Shah',
                quote:
                    'Too long. Prospects on mobile will bounce before the ask.'
            }
        ]
    },
    {
        id: 'c-2',
        mode: 'chat',
        score: 43,
        typeLabel: 'Session Log',
        turns: [
            {
                role: 'user',
                text: 'Do we have a better model for a similar wind speed?',
                at: '9:03:04 AM'
            },
            {
                role: 'agent',
                text: 'Yes, we have the following options catering to different outputs and similar cut-in speeds:\nTurbineAP-CX999D: Generates 5 kW with a cut-in speed of 2.5 m/s (5.6 mph).\nTurbineAP-PC650LC: Generates 1 kW Vertical Axis Wind Turbine with a cut-in speed of 4.5 m/s (10 mph).\n\nSources:\nEnergy Solutions Public Catalogue',
                at: '09:03:24 AM'
            },
            {
                role: 'user',
                text: 'How does this compare with its competitor Bornay Wind 25.3+ which costs lesser with similar specs?',
                at: '9:03:04 AM'
            },
            {
                role: 'agent',
                text: 'Most certainly, we\'d be glad to help with this. An Agent will join now, who will help you with with this request.',
                at: 'Responded in 829 ms'
            }
        ],
        endedBy: 'User',
        endedAt: '09:07:22 AM',
        feedback: [
            {
                name: 'Lana Tayara',
                quote:
                    'Agent should have named the SKU with the closer competitor spec, not deflected to a live agent.'
            }
        ]
    },
    {
        id: 'c-3',
        mode: 'email',
        score: 72,
        typeLabel: 'Email',
        subject: 'Following up on our conversation last week',
        from: 'aria@cyberdinesys.com',
        to: 'sales.leads@acme.com',
        bodyText:
            'Hi Aria,\n\nThanks for taking the time to chat last week about your team\'s cloud infrastructure needs. Based on our discussion, I wanted to share a brief proposal outlining how we can help your team scale operations.\n\nLet me know a time that works for a follow-up call in the next two weeks.',
        feedback: [
            {
                name: 'Devon Ochieng',
                quote:
                    '"Brief proposal" is vague — the follow-up should attach the actual doc.'
            }
        ]
    },
    {
        id: 'c-4',
        mode: 'chat',
        score: 58,
        typeLabel: 'Session Log',
        turns: [
            {
                role: 'user',
                text: 'Do you have anything similar to the SmartGrid 7000?',
                at: '11:04:18 AM'
            },
            {
                role: 'agent',
                text: 'We do — the CX-8500 has comparable specs at a lower price point. Would you like a spec sheet?',
                at: '11:04:29 AM'
            },
            {
                role: 'user',
                text: 'Yes please.',
                at: '11:04:52 AM'
            }
        ],
        endedBy: 'User',
        endedAt: '11:05:38 AM',
        feedback: []
    }
];

// Deterministic palette pick per feedback author so the initials chip color
// stays stable across renders. Six SLDS 2 accent hues rotate on the hash of
// the person's name.
const AVATAR_PALETTE = [
    'cp-snippet__avatar_violet',
    'cp-snippet__avatar_cloud',
    'cp-snippet__avatar_teal',
    'cp-snippet__avatar_orange',
    'cp-snippet__avatar_pink',
    'cp-snippet__avatar_yellow'
];

function _hashName(name) {
    let h = 0;
    for (let i = 0; i < name.length; i++) {
        h = (h * 31 + name.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

// Same score bands the review modal themes its badge with, so the pill
// reads the same in the panel as it does in the full modal.
function _scoreBadgeClass(score) {
    const theme =
        score < 50
            ? 'slds-theme_error'
            : score < 70
              ? 'slds-theme_warning'
              : 'slds-theme_success';
    return `slds-badge ${theme} cp-conv-card__score`;
}

function _initialsFor(name) {
    const parts = String(name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export default class ConversationPanel extends LightningElement {
    @api payload;

    _activeTab = 'actions';
    _convIndex = 0;

    get clusterName() {
        return this.payload?.clusterName || 'Cluster';
    }

    // ── Tab state ──────────────────────────────────────────────────
    get isActionsTabActive() {
        return this._activeTab === 'actions';
    }

    get isConversationsTabActive() {
        return this._activeTab === 'conversations';
    }

    get actionsTabItemClass() {
        return `slds-tabs_default__item${
            this.isActionsTabActive ? ' slds-is-active' : ''
        }`;
    }

    get conversationsTabItemClass() {
        return `slds-tabs_default__item${
            this.isConversationsTabActive ? ' slds-is-active' : ''
        }`;
    }

    handleActionsTabClick(event) {
        event.preventDefault();
        this._activeTab = 'actions';
    }

    handleConversationsTabClick(event) {
        event.preventDefault();
        this._activeTab = 'conversations';
    }

    // ── Actions tab: facts + activity ─────────────────────────────
    /**
     * Facts grid tones — per the mock:
     *   Oldest signal → filled warm orange (attention marker for "old")
     *   Arrival rate  → white pill with border  (neutral outline)
     *   Channel mix   → white pill with border  (neutral outline)
     *   Status        → filled color per state (blue when Active)
     */
    get facts() {
        const f = this.payload?.facts || {};
        const stateVal = f.state || 'Active';
        const stateKey = String(stateVal).toLowerCase();
        return [
            {
                key: 'oldest',
                label: 'Oldest signal',
                value: f.oldestSignal || '—',
                badgeClass: 'slds-badge cp-fact__badge cp-fact__badge_warm'
            },
            {
                key: 'arrival',
                label: 'Arrival rate',
                value: f.arrivalRate || '—',
                badgeClass: 'slds-badge cp-fact__badge cp-fact__badge_outline'
            },
            {
                key: 'channels',
                label: 'Channel mix',
                value: f.channelMix || '—',
                badgeClass: 'slds-badge cp-fact__badge cp-fact__badge_outline'
            },
            {
                key: 'status',
                label: 'Status',
                value: stateVal,
                badgeClass: STATE_BADGE[stateKey] || STATE_BADGE.active
            }
        ];
    }

    get activityItems() {
        return ACTIVITY_ITEMS;
    }

    // ── Actions tab: agent-suggested action cards ─────────────────
    // Counters at the top of the Actions tab. Hardcoded for now (matches
    // the mock's "2" and "8"); replace with derived values when real
    // per-cluster action data is wired up.
    get needsReviewCount() {
        return ACTION_CARDS.length;
    }

    get updatedCount() {
        return 8;
    }

    get actionCards() {
        return ACTION_CARDS.map((card) => ({
            ...card,
            hasValueChange: !!card.valueChange,
            hasDescription: !!card.description,
            sourcesLabel: `Sources (${card.sourcesCount})`
        }));
    }

    _dispatchCardAction(cardId, action) {
        this.dispatchEvent(
            new CustomEvent('cardaction', {
                detail: { cardId, action },
                bubbles: true,
                composed: true
            })
        );
    }

    handleAcceptAll() {
        this._dispatchCardAction(null, 'accept-all');
    }

    handleDismissAll() {
        this._dispatchCardAction(null, 'dismiss-all');
    }

    handleAcceptCard(event) {
        this._dispatchCardAction(event.currentTarget.dataset.id, 'accept');
    }

    handleEditCard(event) {
        this._dispatchCardAction(event.currentTarget.dataset.id, 'edit');
    }

    handleDismissCard(event) {
        this._dispatchCardAction(event.currentTarget.dataset.id, 'dismiss');
    }

    handleToggleSources(event) {
        this._dispatchCardAction(event.currentTarget.dataset.id, 'toggle-sources');
    }

    handleThumbsUp(event) {
        this._dispatchCardAction(event.currentTarget.dataset.id, 'thumbs-up');
    }

    handleThumbsDown(event) {
        this._dispatchCardAction(event.currentTarget.dataset.id, 'thumbs-down');
    }

    handleCopy(event) {
        this._dispatchCardAction(event.currentTarget.dataset.id, 'copy');
    }

    // ── Conversations tab: single card + pagination ───────────────
    get currentConversation() {
        return this._shapeConv(CONVERSATIONS[this._convIndex]);
    }

    get paginationLabel() {
        return `${this._convIndex + 1} of ${CONVERSATIONS.length}`;
    }

    get isFirstConv() {
        return this._convIndex <= 0;
    }

    get isLastConv() {
        return this._convIndex >= CONVERSATIONS.length - 1;
    }

    _shapeConv(c) {
        if (!c) return null;
        const isChat = c.mode === 'chat';
        const isEmail = c.mode === 'email';
        return {
            id: c.id,
            isChat,
            isEmail,
            typeLabel: c.typeLabel,
            scoreLabel: `${c.score}%`,
            scoreBadgeClass: _scoreBadgeClass(c.score),
            typeIconName: isEmail
                ? 'utility:email'
                : 'standard:agent_astro',
            typeIconClass: isEmail
                ? 'cp-conv-card__type-icon cp-conv-card__type-icon_email'
                : 'cp-conv-card__type-icon cp-conv-card__type-icon_agent',

            // Chat shape
            turns: (c.turns || []).map((t, i) => {
                const isUser = t.role === 'user';
                return {
                    key: `${c.id}-t-${i}`,
                    text: t.text,
                    isUser,
                    isAgent: t.role === 'agent',
                    rowClass: `cp-turn cp-turn_${t.role}`,
                    bubbleClass: `cp-bubble cp-bubble_${t.role}`,
                    metaLabel: isUser
                        ? `User - ${t.at}`
                        : t.at.startsWith('Responded')
                            ? t.at
                            : `Agentforce Agent - ${t.at}`
                };
            }),
            endedBy: c.endedBy,
            endedAt: c.endedAt,
            hasEndedLine: isChat && !!c.endedBy,

            // Email shape
            subject: c.subject,
            fromLine: c.from ? `From: ${c.from}` : '',
            toLine: c.to ? `To: ${c.to}` : '',
            bodyParagraphs: (c.bodyText || '')
                .split('\n\n')
                .map((text, i) => ({ key: `${c.id}-p-${i}`, text })),

            // Feedback snippets shape (rendered under the primary body).
            hasFeedback: !!(c.feedback && c.feedback.length),
            feedbackItems: (c.feedback || []).map((f, i) => {
                const hue =
                    AVATAR_PALETTE[_hashName(f.name) % AVATAR_PALETTE.length];
                return {
                    key: `${c.id}-fb-${i}`,
                    name: f.name,
                    quote: f.quote,
                    initials: _initialsFor(f.name),
                    avatarClass: `cp-snippet__avatar ${hue}`
                };
            })
        };
    }

    handlePrevConv() {
        if (this._convIndex > 0) this._convIndex -= 1;
    }

    handleNextConv() {
        if (this._convIndex < CONVERSATIONS.length - 1) this._convIndex += 1;
    }

    // ── Close ─────────────────────────────────────────────────────
    handleClose() {
        this.dispatchEvent(
            new CustomEvent('panelclose', { bubbles: true, composed: true })
        );
    }
}
