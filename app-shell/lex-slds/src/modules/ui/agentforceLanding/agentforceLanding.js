import { LightningElement, api } from 'lwc';
import { TIMING, startSkippableWait } from 'demo/demoConfig';

const PANEL_STATE_KEY = 'proto-kit-panel-agentforce-state';
const STATE_CHANGE_EVENT = 'agentforce-state-change';
const USAGE_CHANGE_EVENT = 'agentforce-usage-change';
const ACCESS_KEY = 'proto-kit-coworker-access';
const ACCESS_CHANGE_EVENT = 'coworker-access-change';

// Credit limit simulation constants
const USAGE_KEY = 'proto-kit-agentforce-usage';
const TOTAL_MESSAGES = 50;
const APPROACHING_THRESHOLD = 0.8; // 80%
const WARNING_THRESHOLD = 0.95; // 95%

/**
 * Agentforce panel — multi-state flow matching Figma designs:
 *   0. "Turn on Agentforce" — setup/consent screen
 *   1. "On the way" — waiting/provisioning (Astro illustration + message)
 *   2. "Ready" — Agentforce ready, Refresh button appears
 *   3. "Chat" — conversational welcome + text input
 *
 * State persists in localStorage so the prototype remembers
 * where the user left off across refreshes.
 *
 * State is shared with the Coworker page component — either can
 * trigger setup and the other will reflect the change immediately.
 */
export default class AgentforceLanding extends LightningElement {
    /** State machine: 'turnon' → 'ontheway' → 'ready' → 'chat' */
    _panelState = 'turnon';

    connectedCallback() {
        // One-time migration: clear stale state from prior prototype versions
        const version = localStorage.getItem('proto-kit-panel-version');
        if (version !== '2') {
            localStorage.removeItem(PANEL_STATE_KEY);
            localStorage.setItem('proto-kit-panel-version', '2');
        }

        // Initialize usage tracking
        this._initUsage();

        const saved = localStorage.getItem(PANEL_STATE_KEY);
        if (saved === 'chat') {
            this._panelState = 'chat';
        } else if (saved === 'ready') {
            this._panelState = 'ready';
        } else if (saved === 'ontheway') {
            this._panelState = 'ontheway';
            this._startWaitingSequence();
        }
        // Default: 'turnon' — no localStorage entry means first visit

        // Listen for state changes from the Coworker page component
        this._handleStateChange = this._onExternalStateChange.bind(this);
        window.addEventListener(STATE_CHANGE_EVENT, this._handleStateChange);

        // Listen for usage/limit state changes from the shared proto menu
        this._handleUsageChange = this._onUsageChange.bind(this);
        window.addEventListener(USAGE_CHANGE_EVENT, this._handleUsageChange);

        // Persona mirrors the coworker twin so the two surfaces never disagree
        // in Demo 2: an end-user sees the gate on both; an admin can turn on.
        this._access = localStorage.getItem(ACCESS_KEY) || 'admin';
        this._handleAccessChange = this._onAccessChange.bind(this);
        window.addEventListener(ACCESS_CHANGE_EVENT, this._handleAccessChange);
    }

    disconnectedCallback() {
        window.removeEventListener(STATE_CHANGE_EVENT, this._handleStateChange);
        window.removeEventListener(USAGE_CHANGE_EVENT, this._handleUsageChange);
        window.removeEventListener(ACCESS_CHANGE_EVENT, this._handleAccessChange);
        // Don't let a pending turn-on wait fire onComplete after teardown.
        this._waitHandle?.cancel();
    }

    /** Persona for the governance story: 'admin' | 'enduser'. */
    _access = 'admin';

    /** React to persona changes broadcast by the coworker twin / toggle. */
    _onAccessChange(event) {
        const mode = event.detail?.mode;
        if (mode === 'admin' || mode === 'enduser') {
            this._access = mode;
        }
    }

    /** True for the end-user persona (can't self-enable AI). */
    get isEndUser() {
        return this._access === 'enduser';
    }

    /** Handle state changes triggered by the Coworker page */
    _onExternalStateChange(event) {
        const { state, source } = event.detail || {};
        if (source === 'panel') return; // Ignore our own events
        // A 'turnon' broadcast from the full-page coworker means the presenter
        // hit the bottom-right Restart. Reset the docked twin all the way back
        // to pristine — phase, usage count, and any in-conversation limit
        // state — so both experiences reset together. Handled unconditionally
        // (even if already 'turnon') so a stale at-limit count can't survive.
        if (state === 'turnon') {
            this._panelState = 'turnon';
            this._messagesUsed = 0;
            this._hitLimitInConversation = false;
            this._inConversation = false;
            return;
        }
        if (state && state !== this._panelState) {
            this._panelState = state;
            if (state === 'ontheway') {
                this._startWaitingSequence();
            }
        }
    }

    /** Handle usage/limit state changes from the coworker proto menu */
    _onUsageChange(event) {
        const { messagesUsed, hitLimitInConversation, source } = event.detail || {};
        if (source === 'panel') return;
        this._messagesUsed = messagesUsed;
        this._hitLimitInConversation = hitLimitInConversation;
        localStorage.setItem(USAGE_KEY, String(messagesUsed));
        if (hitLimitInConversation && !this._inConversation) {
            // Start a conversation so the inline limit state is visible
            this._startConversation('top-opps');
        }
        if (!hitLimitInConversation && messagesUsed >= TOTAL_MESSAGES) {
            // Return-at-limit: reset conversation so full-panel takeover shows
            this._inConversation = false;
        }
        this._clearTextarea();
    }

    /** Broadcast state change to other components */
    _broadcastState(state) {
        localStorage.setItem(PANEL_STATE_KEY, state);
        window.dispatchEvent(new CustomEvent(STATE_CHANGE_EVENT, {
            detail: { state, source: 'panel' }
        }));
    }

    // ─── State visibility ─────────────────────────────────────────────

    get showTurnOn() {
        return this._panelState === 'turnon' && !this.isEndUser;
    }

    get showOnTheWay() {
        return this._panelState === 'ontheway' && !this.isEndUser;
    }

    get showReady() {
        return this._panelState === 'ready' && !this.isEndUser;
    }

    /**
     * End-user gate: this persona can't turn AI on, so instead of the
     * turn-on/on-the-way/ready screens they see a "ask your admin" message
     * until AI is enabled (panelState flips to 'chat').
     */
    get showEndUserGate() {
        return this.isEndUser && this._panelState !== 'chat';
    }

    get showChat() {
        return this._panelState === 'chat' && (!this.isAtLimit || this._hitLimitInConversation);
    }

    // ─── State 0: Turn on ─────────────────────────────────────────────

    handleTurnOn() {
        this._panelState = 'ontheway';
        this._broadcastState('ontheway');
        this._startWaitingSequence();
    }

    // ─── State 1: Waiting ─────────────────────────────────────────────

    /** Handle for the active (skippable) turn-on wait, so we can cancel it. */
    _waitHandle = null;

    _startWaitingSequence() {
        // Transition to "ready" after the demo-tuned turn-on wait. Duration is
        // centralized in demo/demoConfig so this panel and the full-page
        // coworker twin stay in lockstep (both simulate the same provisioning).
        // startSkippableWait still resolves early on the global demo-skip event
        // (the 's' shortcut) even though there's no visible Skip button here;
        // cancel() guards re-entry.
        this._waitHandle?.cancel();
        this._waitHandle = startSkippableWait(TIMING.turnOnWaitMs, () => {
            this._panelState = 'ready';
            this._broadcastState('ready');
        });
    }

    // ─── State 2: Ready ───────────────────────────────────────────────

    handleRefresh() {
        this._panelState = 'chat';
        this._broadcastState('chat');
        // Also set the global AI-enabled flag (used by the full-page coworker)
        localStorage.setItem('proto-kit-ai-enabled', 'true');
    }

    // ─── State 3: Chat ────────────────────────────────────────────────

    /** Whether we're in a conversation (vs. the initial prompt-starters view) */
    _inConversation = false;
    _chatMessages = [];
    _conversationScript = [];
    _scriptIndex = 0;
    _isTyping = false;

    get inConversation() {
        return this._inConversation;
    }

    get showPromptStarters() {
        return !this._inConversation;
    }

    get chatMessages() {
        return this._chatMessages;
    }

    get isTyping() {
        return this._isTyping;
    }

    get promptStarters() {
        return [
            { id: 'summarize', label: 'Summarize account' },
            { id: 'related-opps', label: 'Show related opportunities' },
            { id: 'top-opps', label: 'Show top opportunities' },
        ];
    }

    /**
     * Scripted conversation flows for each prompt starter.
     * Each step is: { role: 'user' | 'agent', text: string }
     * User messages are pre-populated in the textarea; pressing send advances.
     * Agent messages appear after a brief typing delay.
     */
    get _scripts() {
        return {
            summarize: [
                { role: 'user', text: 'Summarize account' },
                { role: 'agent', text: 'Here\'s a summary of Acme Corp:\n\n• Industry: Technology\n• Annual Revenue: $4.2M\n• Employees: 85\n• Open Opportunities: 3 ($280K total)\n• Last Activity: Meeting with VP Sales, June 18\n• Health Score: Strong — engaged across multiple products\n\nKey contacts: Sarah Chen (VP Sales), Marcus Johnson (CTO). Would you like me to dig deeper into any area?' },
                { role: 'user', text: 'What about recent activity?' },
                { role: 'agent', text: 'Here\'s recent activity for Acme Corp (last 30 days):\n\n• Jun 18 — Meeting: Quarterly business review with Sarah Chen. Discussed expansion into Enterprise tier.\n• Jun 14 — Email: Proposal sent for additional 50 licenses.\n• Jun 10 — Call: Marcus Johnson asked about API rate limits for their integration.\n• Jun 3 — Task completed: Contract renewal reminder sent.\n• May 28 — Case resolved: #4521 — SSO configuration issue fixed.\n\nOverall trend: High engagement — they\'re evaluating an upgrade. Want me to draft a follow-up email?' },
                { role: 'user', text: 'Yes, draft a follow-up email to Sarah' },
                { role: 'agent', text: 'Here\'s a draft follow-up email:\n\nTo: Sarah Chen <sarah.chen@acmecorp.com>\nSubject: Next steps on Enterprise upgrade\n\nHi Sarah,\n\nGreat connecting at our QBR last week. I wanted to follow up on the Enterprise upgrade discussion.\n\nBased on our conversation, I\'ve put together final pricing that includes the volume discount for 50 additional licenses. The proposal is attached for your review.\n\nKey highlights:\n• 15% volume discount applied\n• Dedicated onboarding support included\n• Q3 start date as discussed\n\nWould you have 15 minutes this week to walk through the details? I\'m available Thursday or Friday afternoon.\n\nBest,\n[Your name]\n\nWould you like me to adjust the tone, add anything, or send it as-is?' },
            ],
            'related-opps': [
                { role: 'user', text: 'Show related opportunities' },
                { role: 'agent', text: 'Found 3 open opportunities related to your current account:\n\n1. Acme Corp — Enterprise Upgrade\n   • Amount: $150,000\n   • Stage: Proposal/Price Quote\n   • Close Date: Jul 15, 2026\n   • Probability: 75%\n\n2. Acme Corp — Additional Licenses (50)\n   • Amount: $80,000\n   • Stage: Negotiation\n   • Close Date: Jun 30, 2026\n   • Probability: 60%\n\n3. Acme Corp — Training Services\n   • Amount: $50,000\n   • Stage: Needs Analysis\n   • Close Date: Aug 10, 2026\n   • Probability: 40%\n\nTotal pipeline: $280,000. Want me to show next steps for any of these?' },
                { role: 'user', text: 'Tell me more about the Enterprise Upgrade' },
                { role: 'agent', text: 'Here\'s the full picture on Acme Corp — Enterprise Upgrade:\n\n• Owner: You\n• Created: Apr 12, 2026\n• Stage History: Prospecting → Qualification → Proposal (current)\n• Decision Maker: Sarah Chen (VP Sales)\n• Competitor: None identified\n• Next Step: Present final pricing by Jun 25\n\nRecent Activity:\n• Jun 18 — QBR meeting: Sarah confirmed budget is approved for Q3\n• Jun 14 — Sent revised proposal with volume discount\n• May 30 — Demo of Enterprise features to technical team\n\nRisks: None flagged. Deal is on track.\n\nShall I draft the final pricing email, or schedule a follow-up meeting?' },
                { role: 'user', text: 'Schedule a follow-up meeting with Sarah for Thursday' },
                { role: 'agent', text: 'I\'ve checked your calendar and Sarah\'s availability:\n\n✅ Thursday, Jun 26 — 2:00 PM - 2:30 PM works for both of you.\n\nHere\'s what I\'ll send:\n\nMeeting: Acme Corp — Enterprise Upgrade Final Review\nWhen: Thu, Jun 26, 2:00 PM (30 min)\nWho: You + Sarah Chen\nLocation: Video call (link auto-generated)\nAgenda: Review final pricing and confirm Q3 start date\n\nShall I send this invite, or would you prefer a different time?' },
            ],
            'top-opps': [
                { role: 'user', text: 'Show top opportunities' },
                { role: 'agent', text: 'Here are your top opportunities by amount:\n\n1. Global Tech — Platform Deal\n   • Amount: $320,000 | Stage: Negotiation\n   • Close: Jul 30, 2026 | Prob: 80%\n\n2. Acme Corp — Enterprise Upgrade\n   • Amount: $150,000 | Stage: Proposal\n   • Close: Jul 15, 2026 | Prob: 75%\n\n3. Zenith Solutions — New Business\n   • Amount: $125,000 | Stage: Qualification\n   • Close: Aug 20, 2026 | Prob: 50%\n\n4. Acme Corp — Additional Licenses\n   • Amount: $80,000 | Stage: Negotiation\n   • Close: Jun 30, 2026 | Prob: 60%\n\n5. BrightPath Inc — Renewal + Expansion\n   • Amount: $65,000 | Stage: Proposal\n   • Close: Jul 5, 2026 | Prob: 90%\n\nTotal pipeline: $740,000. Your weighted forecast is $512K. Which one would you like to focus on?' },
                { role: 'user', text: 'Which are at risk?' },
                { role: 'agent', text: 'Based on activity patterns and stage duration, here are the at-risk deals:\n\n⚠️ Zenith Solutions — New Business ($125K)\n• Risk: Stalled in Qualification for 28 days\n• Last activity: Jun 1 (no response to follow-up)\n• Recommendation: Reach out to a different contact or offer a demo\n\n⚠️ Acme Corp — Additional Licenses ($80K)\n• Risk: Close date is Jun 30 — only 8 days away, still in Negotiation\n• Last activity: Jun 14 (proposal sent, no reply)\n• Recommendation: Call Sarah Chen to confirm timeline\n\n✅ The other 3 deals look healthy with recent engagement.\n\nWant me to draft outreach for either of the at-risk deals?' },
                { role: 'user', text: 'Draft an email for Zenith Solutions' },
                { role: 'agent', text: 'Here\'s a re-engagement email for Zenith Solutions:\n\nTo: David Park <d.park@zenithsolutions.io>\nSubject: Quick question about your evaluation\n\nHi David,\n\nI wanted to check in — it\'s been a few weeks since our initial conversation about how we can support Zenith\'s growth plans.\n\nI know things get busy, so I wanted to offer a couple of options:\n\n1. A 20-minute live demo focused specifically on the integration capabilities you mentioned\n2. A short video walkthrough I can send over — watch on your own time\n\nNo pressure either way. If priorities have shifted, totally understand — just let me know and I\'ll follow up at a better time.\n\nBest,\n[Your name]\n\nThis takes a softer approach since they\'ve gone quiet. Want me to adjust the tone, or should I also loop in another contact at Zenith?' },
            ],
        };
    }

    handlePromptClick(event) {
        const id = event.currentTarget.dataset.id;
        this._startConversation(id);
    }

    /** Start a scripted conversation from a prompt starter */
    _startConversation(scriptId) {
        const script = this._scripts[scriptId];
        if (!script) return;

        this._inConversation = true;
        this._conversationScript = script;
        this._scriptIndex = 0;
        this._chatMessages = [];
        this._isSendDisabled = true;
        this._advanceScript();
    }

    /** Advance through the script — show next message(s) */
    _advanceScript() {
        if (this._scriptIndex >= this._conversationScript.length) return;

        const step = this._conversationScript[this._scriptIndex];
        this._scriptIndex++;

        const bubbleClass = step.role === 'user'
            ? 'chat-bubble chat-bubble_user'
            : 'chat-bubble chat-bubble_agent';

        if (step.role === 'user') {
            // Show user message in conversation
            this._chatMessages = [...this._chatMessages, { ...step, bubbleClass, id: `msg-${this._chatMessages.length}` }];
            // Auto-advance to agent response
            if (this._scriptIndex < this._conversationScript.length) {
                this._isTyping = true;
                this._scrollChatToBottom();
                // eslint-disable-next-line @lwc/lwc/no-async-operation
                setTimeout(() => {
                    this._isTyping = false;
                    this._advanceScript();
                }, 1500);
            }
        } else {
            // Show agent message
            this._chatMessages = [...this._chatMessages, { ...step, bubbleClass, id: `msg-${this._chatMessages.length}` }];
            this._scrollChatToBottom();
            // Pre-populate textarea with next user message if available
            this._queueNextUserMessage();
        }
    }

    /** Pre-populate the textarea with the next scripted user message */
    _queueNextUserMessage() {
        if (this._scriptIndex >= this._conversationScript.length) {
            // Script exhausted — fast-forward usage for prototype demo purposes.
            // Each completed conversation jumps usage forward so the limit states
            // are reachable within a few interactions rather than 50 sends.
            this._fastForwardUsage();
            return;
        }

        const next = this._conversationScript[this._scriptIndex];
        if (next.role === 'user') {
            // eslint-disable-next-line @lwc/lwc/no-async-operation
            setTimeout(() => {
                const textarea = this.template.querySelector('.chat-textarea');
                if (textarea) {
                    textarea.value = next.text;
                    this._isSendDisabled = false;
                }
            }, 100);
        }
    }

    /**
     * Fast-forward usage counter for prototype demo.
     * 1st conversation → jump to approaching (80%)
     * 2nd conversation → jump to warning (95%)
     * 3rd conversation → one message from limit
     */
    _fastForwardUsage() {
        if (this._messagesUsed < TOTAL_MESSAGES * APPROACHING_THRESHOLD) {
            // Jump to approaching threshold
            this._messagesUsed = Math.floor(TOTAL_MESSAGES * APPROACHING_THRESHOLD);
        } else if (this._messagesUsed < TOTAL_MESSAGES * WARNING_THRESHOLD) {
            // Jump to warning threshold
            this._messagesUsed = Math.floor(TOTAL_MESSAGES * WARNING_THRESHOLD);
        } else if (this._messagesUsed < TOTAL_MESSAGES - 1) {
            // One message from limit
            this._messagesUsed = TOTAL_MESSAGES - 1;
        }
        localStorage.setItem(USAGE_KEY, String(this._messagesUsed));
    }

    _scrollChatToBottom() {
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            const container = this.template.querySelector('.chat-conversation');
            if (container) {
                container.scrollTop = container.scrollHeight;
            }
        }, 50);
    }

    _isSendDisabled = true;

    get isSendDisabled() {
        return this._isSendDisabled;
    }

    handleKeydown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.handleSend();
        }
    }

    handleInputResize(event) {
        const textarea = event.target;
        this._isSendDisabled = !textarea.value.trim();
        // Auto-grow textarea
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }

    handleSend() {
        const textarea = this.template.querySelector('.chat-textarea');
        if (!textarea?.value?.trim()) return;

        // Block sends if at limit
        if (this.isAtLimit) return;

        // Increment usage on every send
        this._incrementUsage();

        // If we're in a scripted conversation, advance the script
        if (this._inConversation && this._scriptIndex < this._conversationScript.length) {
            textarea.value = '';
            textarea.style.height = 'auto';
            this._isSendDisabled = true;
            this._advanceScript();
        } else {
            // Free-form send (no script or script exhausted)
            // eslint-disable-next-line no-console
            console.info('[agentforce-panel] message sent:', textarea.value.trim());
            textarea.value = '';
            textarea.style.height = 'auto';
            this._isSendDisabled = true;
        }
    }

    // ─── Credit Limit / Usage ─────────────────────────────────────────

    /** Number of messages "used" this month. Simulated via localStorage. */
    _messagesUsed = 0;

    /** Whether the user hit the limit during an active conversation (not on reload) */
    _hitLimitInConversation = false;

    /** Initialize usage — always start at normal (0) */
    _initUsage() {
        this._messagesUsed = 0;
    }

    /** Increment usage count (called after each send in chat) */
    _incrementUsage() {
        this._messagesUsed = Math.min(this._messagesUsed + 1, TOTAL_MESSAGES);
        localStorage.setItem(USAGE_KEY, String(this._messagesUsed));
        if (this._messagesUsed >= TOTAL_MESSAGES) {
            this._hitLimitInConversation = true;
            this._clearTextarea();
        }
    }

    /** Clear textarea content when limit activates */
    _clearTextarea() {
        const textarea = this.template.querySelector('.chat-textarea');
        if (textarea) {
            textarea.value = '';
            textarea.style.height = 'auto';
        }
    }

    get usagePercent() {
        return Math.round((this._messagesUsed / TOTAL_MESSAGES) * 100);
    }

    get messagesRemaining() {
        return Math.max(0, TOTAL_MESSAGES - this._messagesUsed);
    }

    get isAtLimit() {
        return this._messagesUsed >= TOTAL_MESSAGES;
    }

    get isWarning() {
        const pct = this._messagesUsed / TOTAL_MESSAGES;
        return pct >= WARNING_THRESHOLD && pct < 1;
    }

    get isApproaching() {
        const pct = this._messagesUsed / TOTAL_MESSAGES;
        return pct >= APPROACHING_THRESHOLD && pct < WARNING_THRESHOLD;
    }

    // ─── Dock state (matches coworker pattern) ────────────────────────

    get chatDockClass() {
        let cls = 'chat-dock';
        if (this.isApproaching) cls += ' chat-dock_approaching';
        if (this.isWarning) cls += ' chat-dock_warning';
        if (this.isAtLimit) cls += ' chat-dock_limit';
        return cls;
    }

    get showDockProgress() {
        return this.isApproaching || this.isWarning;
    }

    get showDockUsageText() {
        return this.isApproaching || this.isWarning;
    }

    get dockProgressFillClass() {
        if (this.isWarning) return 'chat-dock__progress-fill chat-dock__progress-fill_warning';
        return 'chat-dock__progress-fill';
    }

    get usageBarFillStyle() {
        return `width: ${this.usagePercent}%`;
    }

    get dockUsageTextClass() {
        if (this.isWarning) return 'chat-dock__usage-text chat-dock__usage-text_warning';
        return 'chat-dock__usage-text';
    }

    get dockUsageLabel() {
        const remaining = this.messagesRemaining;
        if (this.isWarning) {
            return remaining === 1
                ? '1 message remaining'
                : `${remaining} messages remaining`;
        }
        return `${remaining} of ${TOTAL_MESSAGES} remaining`;
    }

    get limitFooterMessage() {
        return `Monthly limit reached · Resets July 1`;
    }

    get totalMessages() {
        return TOTAL_MESSAGES;
    }

    get resetDateText() {
        return 'Resets July 1, 2026 (9 days)';
    }


    /** Full-panel takeover shown when user returns while at limit */
    get showAtLimit() {
        return this._panelState === 'chat' && this.isAtLimit && !this._hitLimitInConversation;
    }

    handleUpgrade() {
        // eslint-disable-next-line no-console
        console.info('[agentforce-panel] Upgrade button clicked');
    }


    // ─── Public: reset for prototype menu ─────────────────────────────

    @api resetState() {
        localStorage.removeItem(PANEL_STATE_KEY);
        localStorage.removeItem('proto-kit-ai-enabled');
        localStorage.removeItem(USAGE_KEY);
        this._panelState = 'turnon';
        this._messagesUsed = 0;
        window.dispatchEvent(new CustomEvent(STATE_CHANGE_EVENT, {
            detail: { state: 'turnon', source: 'panel' }
        }));
    }
}
