import { LightningElement } from 'lwc';
import { navigate } from '../../../router';

/**
 * Agentforce Coworker landing page — the "Ask" experience.
 *
 * Displays a personalised greeting (rotating), a large prompt textarea,
 * disclaimer row, and three action-pill dropdowns (Find, Catch Up, Plan)
 * with suggested prompts.
 *
 * Matches production Agentforce Coworker at:
 * /lightning/search/agent
 *
 * State is shared with the panel's AgentforceLanding component — either
 * can trigger setup and the other will reflect the change immediately
 * via the 'agentforce-state-change' window event and localStorage.
 */

/** Greeting/subtitle pairs that rotate on each visit. */
const GREETINGS = [
    { greeting: 'What\'s on your radar?', subtitle: 'Ask a question. See the big picture.' },
    { greeting: 'Let\'s dive in.', subtitle: 'Just ask. We\'re on it.' },
    { greeting: 'What are you working on?', subtitle: 'Let\'s tackle it together. Ask away.' },
];

/** Placeholder text options that rotate. */
const PLACEHOLDERS = [
    'Try "What do I need to know about Acme Corp. before tomorrow\'s meeting?"',
    'Try "What\'s changed with my enterprise accounts since last Wednesday?"',
    'Try "What\'s changed with my top accounts this week?"',
];

const AI_ENABLED_KEY = 'proto-kit-ai-enabled';
const PANEL_STATE_KEY = 'proto-kit-panel-agentforce-state';
const STATE_CHANGE_EVENT = 'agentforce-state-change';
const USAGE_CHANGE_EVENT = 'agentforce-usage-change';
const USAGE_KEY = 'proto-kit-agentforce-usage';
const ACCESS_KEY = 'proto-kit-coworker-access';
const ACCESS_CHANGE_EVENT = 'coworker-access-change';
const TOTAL_MESSAGES = 50;
const APPROACHING_THRESHOLD = 0.8;
const WARNING_THRESHOLD = 0.95;

export default class Coworker extends LightningElement {
    isFindOpen = false;
    isCatchUpOpen = false;
    isPlanOpen = false;
    _aiEnabled = false;

    _greetingIndex = Math.floor(Math.random() * GREETINGS.length);

    /** Agentforce astronaut illustration path.
     *  - Deploy (hash mode): resolve relative to the document base
     *    (…/lex-slds/) so it works under a gh-pages subdirectory.
     *  - Dev (pathname mode): anchor to the server root, since the
     *    document path varies with the active route (e.g. /starter/coworker)
     *    and a relative "images/…" path would 404 → broken image.
     *  Mirrors globalHeader.logoSrc. */
    get illustrationSrc() {
        return import.meta.env.VITE_ROUTER_MODE === 'hash'
            ? new URL('./images/agentforce-astro.png', document.baseURI).href
            : '/images/agentforce-astro.png';
    }

    connectedCallback() {
        this._handleDocClickBound = this._handleDocClick.bind(this);
        document.addEventListener('click', this._handleDocClickBound);
        // Default to AI enabled for this prototype
        const stored = localStorage.getItem(AI_ENABLED_KEY);
        this._aiEnabled = stored === null ? true : stored === 'true';

        // Initialize usage tracking
        this._initUsage();

        // Initialize nudge style from prototype options
        this._initNudgeStyle();

        // Initialize access mode (user-enable vs. admin-gated) from prototype options
        this._initAccessMode();

        // Sync setup state from localStorage (may have been set by the panel)
        if (!this._aiEnabled) {
            const saved = localStorage.getItem(PANEL_STATE_KEY);
            if (saved === 'ontheway') {
                this._setupState = 'ontheway';
                this._startWaitingSequence();
            } else if (saved === 'ready') {
                this._setupState = 'ready';
            } else if (saved === 'chat') {
                this._aiEnabled = true;
            }
        }

        // Listen for state changes from the panel component
        this._handleStateChange = this._onExternalStateChange.bind(this);
        window.addEventListener(STATE_CHANGE_EVENT, this._handleStateChange);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this._handleDocClickBound);
        window.removeEventListener(STATE_CHANGE_EVENT, this._handleStateChange);
        window.removeEventListener('gs-nudge-change', this._handleNudgeChangeBound);
        window.removeEventListener(ACCESS_CHANGE_EVENT, this._handleAccessChangeBound);
    }

    /** Handle state changes triggered by the panel */
    _onExternalStateChange(event) {
        const { state, source } = event.detail || {};
        if (source === 'coworker') return; // Ignore our own events
        if (state === 'chat') {
            this._aiEnabled = true;
        } else if (state === 'turnon') {
            this._aiEnabled = false;
            this._setupState = 'turnon';
        } else if (state && state !== this._setupState) {
            this._setupState = state;
            if (state === 'ontheway') {
                this._startWaitingSequence();
            }
        }
    }

    /** Broadcast state change to other components */
    _broadcastState(state) {
        localStorage.setItem(PANEL_STATE_KEY, state);
        window.dispatchEvent(new CustomEvent(STATE_CHANGE_EVENT, {
            detail: { state, source: 'coworker' }
        }));
    }

    /** State machine: 'turnon' → 'ontheway' → 'ready' → 'coworker' */
    _setupState = 'turnon';

    /** Whether AI/Agentforce is enabled for this org. */
    get isAiEnabled() {
        return this._aiEnabled;
    }

    get showTurnOn() {
        return !this._aiEnabled && this._setupState === 'turnon' && !this.showEndUserSetup;
    }

    /**
     * End-user setup screen: end users who can't self-enable Coworker see an
     * informational screen asking them to have their Salesforce admin turn it
     * on. The admin persona instead sees the "Turn on AI" consent screen.
     * Only relevant before AI is enabled and while awaiting first turn-on.
     */
    get showEndUserSetup() {
        return !this._aiEnabled && this._setupState === 'turnon' && this._accessMode === 'enduser';
    }

    get showOnTheWay() {
        return !this._aiEnabled && this._setupState === 'ontheway';
    }

    get showReady() {
        return !this._aiEnabled && this._setupState === 'ready';
    }

    /** User clicks "Agree and Enable" — show the "on the way" screen. */
    handleTurnOn() {
        this._setupState = 'ontheway';
        this._broadcastState('ontheway');
        this._startWaitingSequence();
    }

    /** Shared waiting sequence — after 5s transition to ready */
    _startWaitingSequence() {
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this._setupState = 'ready';
            this._broadcastState('ready');
        }, 5000);
    }

    /** User clicks "Refresh" — enable AI and show coworker. */
    handleRefresh() {
        localStorage.setItem(AI_ENABLED_KEY, 'true');
        this._aiEnabled = true;
        this._broadcastState('chat');
    }

    /** Show the coworker "Ask" experience (not in conversation, not at full limit) */
    get showCoworkerHome() {
        return this._aiEnabled && !this._inConversation && !this.showAtLimitFull;
    }


    /** Show conversation view */
    get showConversation() {
        return this._aiEnabled && this._inConversation;
    }

    /** User first name — pulled from the mock profile in localStorage or defaults. */
    get firstName() {
        try {
            const profile = JSON.parse(localStorage.getItem('proto-kit-user-profile') || '{}');
            return profile.firstName || 'there';
        } catch {
            return 'there';
        }
    }

    get greetingText() {
        return `Hi, ${this.firstName}. ${GREETINGS[this._greetingIndex].greeting}`;
    }

    get subtitleText() {
        return GREETINGS[this._greetingIndex].subtitle;
    }

    get placeholderText() {
        if (this.isAtLimit) return 'Message limit reached';
        return PLACEHOLDERS[this._greetingIndex % PLACEHOLDERS.length];
    }

    get convPlaceholderText() {
        if (this.isAtLimit) return 'Message limit reached';
        return 'Describe your task or ask a question...';
    }

    // ─── Find dropdown items ───────────────────────────────────────────
    get findItems() {
        return [
            { id: 'find-1', label: 'Show me my open opportunities', scriptId: 'find-opps' },
            { id: 'find-2', label: 'Find all high-priority cases assigned to me', scriptId: 'find-cases' },
            { id: 'find-3', label: 'Show me contacts for my top account', scriptId: 'find-contacts' },
        ].map((item, idx) => ({
            ...item,
            itemClass: idx === 0
                ? 'coworker__dropdown-item coworker__dropdown-item_first'
                : 'coworker__dropdown-item',
        }));
    }

    // ─── Catch Up dropdown items ───────────────────────────────────────
    get catchUpItems() {
        return [
            { id: 'catchup-1', label: 'Summarize my most recent case', scriptId: 'catchup-case' },
            { id: 'catchup-2', label: 'Catch me up on my key accounts', scriptId: 'catchup-accounts' },
            { id: 'catchup-3', label: 'Summarize changes in my pipeline this month', scriptId: 'catchup-pipeline' },
        ].map((item, idx) => ({
            ...item,
            itemClass: idx === 0
                ? 'coworker__dropdown-item coworker__dropdown-item_first'
                : 'coworker__dropdown-item',
        }));
    }

    // ─── Plan dropdown items ───────────────────────────────────────────
    get planItems() {
        return [
            { id: 'plan-1', label: 'Plan my work for today', scriptId: 'plan-today' },
            { id: 'plan-2', label: 'Which of my deals are at risk?', scriptId: 'plan-risk' },
            { id: 'plan-3', label: 'Help me prepare for my next meeting', scriptId: 'plan-meeting' },
        ].map((item, idx) => ({
            ...item,
            itemClass: idx === 0
                ? 'coworker__dropdown-item coworker__dropdown-item_first'
                : 'coworker__dropdown-item',
        }));
    }

    // ─── Scripted conversations ───────────────────────────────────────
    get _scripts() {
        return {
            'find-opps': [
                { role: 'user', text: 'Show me my open opportunities' },
                { role: 'agent', text: 'Here are your open opportunities:\n\n1. Global Tech — Platform Deal\n   • Amount: $320,000 | Stage: Negotiation\n   • Close: Jul 30, 2026 | Prob: 80%\n\n2. Acme Corp — Enterprise Upgrade\n   • Amount: $150,000 | Stage: Proposal\n   • Close: Jul 15, 2026 | Prob: 75%\n\n3. Zenith Solutions — New Business\n   • Amount: $125,000 | Stage: Qualification\n   • Close: Aug 20, 2026 | Prob: 50%\n\n4. Acme Corp — Additional Licenses\n   • Amount: $80,000 | Stage: Negotiation\n   • Close: Jun 30, 2026 | Prob: 60%\n\n5. BrightPath Inc — Renewal + Expansion\n   • Amount: $65,000 | Stage: Proposal\n   • Close: Jul 5, 2026 | Prob: 90%\n\nTotal pipeline: $740,000. Which one would you like to focus on?' },
                { role: 'user', text: 'Tell me more about Global Tech' },
                { role: 'agent', text: 'Here\'s the full picture on Global Tech — Platform Deal:\n\n• Owner: You\n• Created: Mar 5, 2026\n• Stage History: Prospecting → Qualification → Negotiation (current)\n• Decision Maker: Lisa Wang (CTO)\n• Champion: James Rodriguez (VP Engineering)\n• Competitor: ServiceNow (identified Q1)\n• Next Step: Final contract review by Jul 15\n\nRecent Activity:\n• Jun 20 — Call: Reviewed final pricing with Lisa. Verbal agreement pending legal.\n• Jun 15 — Email: Sent updated SOW with implementation timeline.\n• Jun 8 — Meeting: Technical deep-dive with engineering team.\n\nRisks: Legal review may push close date by 1-2 weeks.\n\nWant me to draft the follow-up email for the legal review, or show related contacts?' },
                { role: 'user', text: 'Draft a follow-up email to Lisa about the legal review' },
                { role: 'agent', text: 'Here\'s a draft follow-up:\n\nTo: Lisa Wang <lisa.wang@globaltech.com>\nSubject: Contract review — next steps\n\nHi Lisa,\n\nGreat speaking yesterday about the final contract terms. I\'m glad we\'re aligned on the scope and timeline.\n\nTo keep things moving toward our Jul 30 close:\n\n1. I\'ve sent the updated SOW to your legal team (cc\'d James)\n2. Our legal contact for any questions: Sarah Miller (sarah.m@salesforce.com)\n3. I\'m available for a joint call if that would speed up the review\n\nIs there anything else you need from my side to keep this on track?\n\nBest,\n[Your name]\n\nShall I adjust the tone or add anything?' },
            ],
            'find-cases': [
                { role: 'user', text: 'Find all high-priority cases assigned to me' },
                { role: 'agent', text: 'Found 4 high-priority cases assigned to you:\n\n🔴 Case #8821 — SSO Login Failure (Critical)\n   • Account: Global Tech | Opened: Jun 20\n   • Status: In Progress | SLA: 2 hours remaining\n\n🟠 Case #8819 — API Rate Limit Errors (High)\n   • Account: Acme Corp | Opened: Jun 19\n   • Status: Waiting on Customer | SLA: On track\n\n🟠 Case #8815 — Data Sync Delay (High)\n   • Account: Zenith Solutions | Opened: Jun 18\n   • Status: In Progress | SLA: 6 hours remaining\n\n🟠 Case #8812 — Report Export Timeout (High)\n   • Account: BrightPath Inc | Opened: Jun 17\n   • Status: Escalated | SLA: Breached (4 hours)\n\n⚠️ Case #8812 has breached SLA. Would you like me to draft an update for that one first?' },
                { role: 'user', text: 'Yes, help me with the breached SLA case' },
                { role: 'agent', text: 'Here\'s the full context on Case #8812:\n\n• Issue: Report exports timing out for reports > 10k rows\n• Customer contact: Patricia Lee (BrightPath)\n• Escalated to: Engineering (Jun 18)\n• Engineering update (Jun 20): Fix deployed to sandbox, production patch ETA Jun 23\n• Last customer communication: Jun 18 (escalation notice)\n\nRecommended actions:\n1. Update Patricia that a fix is in sandbox testing\n2. Set expectation for Jun 23 production patch\n3. Offer workaround: export in smaller batches (< 5k rows)\n\nShall I draft the customer update email?' },
                { role: 'user', text: 'Yes, draft the update' },
                { role: 'agent', text: 'Here\'s the customer update:\n\nTo: Patricia Lee <p.lee@brightpath.com>\nSubject: Update on report export issue (Case #8812)\n\nHi Patricia,\n\nI wanted to give you an update on the report export timeout issue you reported.\n\nGood news — our engineering team has identified the root cause and deployed a fix to our testing environment. Here\'s the timeline:\n\n• Current status: Fix verified in sandbox\n• Production deployment: June 23 (Monday)\n• Expected resolution: Full fix live by end of day Monday\n\nIn the meantime, you can work around the issue by exporting reports with fewer than 5,000 rows. If you need a larger export urgently, let me know and I can run it on our end.\n\nI\'ll confirm once the production fix is live. Sorry for the inconvenience.\n\nBest,\n[Your name]\n\nWant me to send this, or adjust anything?' },
            ],
            'find-contacts': [
                { role: 'user', text: 'Show me contacts for my top account' },
                { role: 'agent', text: 'Your top account by revenue is Global Tech ($320K open pipeline). Here are the key contacts:\n\n👤 Lisa Wang — CTO (Decision Maker)\n   • Email: lisa.wang@globaltech.com\n   • Last contact: Jun 20 (call — contract review)\n   • Relationship: Strong\n\n👤 James Rodriguez — VP Engineering (Champion)\n   • Email: j.rodriguez@globaltech.com\n   • Last contact: Jun 8 (technical deep-dive)\n   • Relationship: Strong\n\n👤 Michael Chen — Procurement Director\n   • Email: m.chen@globaltech.com\n   • Last contact: Jun 15 (SOW review)\n   • Relationship: Neutral\n\n👤 Priya Patel — Engineering Manager\n   • Email: p.patel@globaltech.com\n   • Last contact: Jun 8 (attended deep-dive)\n   • Relationship: Positive\n\nWho would you like to reach out to?' },
                { role: 'user', text: 'When did I last talk to Michael Chen?' },
                { role: 'agent', text: 'Here\'s your interaction history with Michael Chen (Procurement Director, Global Tech):\n\n• Jun 15 — Email: Sent updated SOW and pricing breakdown. He acknowledged receipt, no questions.\n• Jun 2 — Meeting: Joined the commercial terms discussion. Raised questions about payment terms (resolved — Net 45 agreed).\n• May 20 — Email: Initial intro when deal moved to Negotiation stage.\n\nKey notes:\n• Michael handles final contract sign-off after Lisa approves terms\n• Prefers email over calls\n• Payment terms were his main concern (now resolved)\n\nHe hasn\'t raised any blockers since the Net 45 agreement. Want me to loop him into the legal review thread, or draft a check-in?' },
                { role: 'user', text: 'Draft a quick check-in email to him' },
                { role: 'agent', text: 'Here\'s a brief check-in:\n\nTo: Michael Chen <m.chen@globaltech.com>\nSubject: Quick check-in — contract review\n\nHi Michael,\n\nHope you\'re doing well. Wanted to touch base as the contract moves through legal review on your side.\n\nJust confirming everything looks good from a procurement standpoint — the Net 45 terms and SOW scope we agreed on are all reflected in the final doc.\n\nIf any questions come up from your team during review, happy to jump on a quick call. Otherwise, I\'ll follow up next week.\n\nBest,\n[Your name]\n\nShort and low-pressure since he hasn\'t flagged concerns. Want me to adjust?' },
            ],
            'catchup-case': [
                { role: 'user', text: 'Summarize my most recent case' },
                { role: 'agent', text: 'Your most recent case:\n\n📋 Case #8821 — SSO Login Failure\n• Account: Global Tech\n• Priority: Critical\n• Opened: Jun 20, 2026 (2 days ago)\n• Status: In Progress\n• SLA: 2 hours remaining\n\nSummary:\nGlobal Tech users unable to log in via SSO since 8:00 AM today. Affecting ~200 users. Their IT team confirmed no changes on their identity provider side. Initial investigation points to a certificate expiration in our SAML configuration.\n\nTimeline:\n• Jun 20 8:15 AM — Case created by Lisa Wang\n• Jun 20 8:30 AM — You acknowledged and began investigation\n• Jun 20 9:00 AM — Identified expired SAML cert as likely cause\n• Jun 20 9:15 AM — Requested new cert from security team\n\nNext step: Waiting on security team to issue replacement certificate.\n\nWant me to check on the cert status or draft an update to the customer?' },
                { role: 'user', text: 'Draft a status update for Lisa' },
                { role: 'agent', text: 'Here\'s a status update:\n\nTo: Lisa Wang <lisa.wang@globaltech.com>\nSubject: SSO Issue Update — Fix in progress (Case #8821)\n\nHi Lisa,\n\nQuick update on the SSO login issue:\n\n• Root cause: An authentication certificate expired overnight\n• Fix: Our security team is issuing a replacement certificate now\n• ETA: Should be resolved within the next 1-2 hours\n\nWorkaround: Users can log in directly at globaltech.my.salesforce.com using their Salesforce credentials (not SSO) in the meantime.\n\nI\'ll send confirmation once SSO is restored. Apologies for the disruption.\n\n[Your name]\n\nWant me to also notify James Rodriguez, or just send to Lisa?' },
                { role: 'user', text: 'Send to both Lisa and James' },
                { role: 'agent', text: 'Updated the email to include both recipients:\n\nTo: Lisa Wang <lisa.wang@globaltech.com>, James Rodriguez <j.rodriguez@globaltech.com>\nSubject: SSO Issue Update — Fix in progress (Case #8821)\n\n[Same content as above]\n\n✅ Ready to send. I\'ve also:\n• Added a case comment with the root cause and ETA\n• Set a 1-hour reminder to follow up if the cert hasn\'t been issued\n• Flagged this for your daily standup notes\n\nAnything else on this case?' },
            ],
            'catchup-accounts': [
                { role: 'user', text: 'Catch me up on my key accounts' },
                { role: 'agent', text: 'Here\'s a summary of activity across your key accounts (last 7 days):\n\n🏢 Global Tech ($320K pipeline)\n• SSO critical case opened (Jun 20) — in progress\n• Contract in legal review — verbal agreement secured\n• Risk: None flagged\n\n🏢 Acme Corp ($230K pipeline)\n• Enterprise upgrade proposal sent (Jun 14) — awaiting response\n• Additional licenses deal closing Jun 30 — needs follow-up\n• Risk: License deal close date in 8 days, no reply to proposal\n\n🏢 Zenith Solutions ($125K pipeline)\n• Stalled in Qualification for 28 days\n• No response to last outreach (Jun 1)\n• Risk: High — may need new approach or different contact\n\n🏢 BrightPath Inc ($65K pipeline)\n• Renewal + expansion on track (90% prob)\n• SLA breach on support case #8812 — fix ETA Jun 23\n• Risk: Low for deal, moderate for relationship due to case\n\nOverall: 2 accounts need attention (Acme licenses, Zenith). Want me to dig into either?' },
                { role: 'user', text: 'What should I do about Zenith?' },
                { role: 'agent', text: 'Here\'s my recommendation for Zenith Solutions:\n\n📊 Situation:\n• $125K deal stuck in Qualification since May 25\n• Primary contact David Park hasn\'t responded since Jun 1\n• No competitor activity detected\n• They attended your initial demo and showed genuine interest\n\n💡 Recommended approach:\n\n1. Try a different contact — I found:\n   • Sarah Kim (VP Operations) — connected to David, active on LinkedIn\n   • Tom Brooks (Director of IT) — attended a webinar last month\n\n2. Change the medium — David may be email-fatigued:\n   • Send a brief LinkedIn message\n   • Or try a direct call Tuesday 10-11 AM (his calendar typically open)\n\n3. Offer a low-commitment next step:\n   • Short video walkthrough (no meeting required)\n   • ROI calculator with their specific data\n\nWant me to draft outreach to Sarah Kim, or a re-engagement message to David with the video offer?' },
                { role: 'user', text: 'Draft a message to Sarah Kim' },
                { role: 'agent', text: 'Here\'s an intro message for Sarah Kim:\n\nTo: Sarah Kim <s.kim@zenithsolutions.io>\nSubject: Quick intro — supporting Zenith\'s growth plans\n\nHi Sarah,\n\nI\'m working with David Park on how we can support Zenith\'s growth initiatives. He and I had a great initial conversation about your integration needs, and I wanted to connect with you as well since this impacts your operations team.\n\nI put together a short (3-min) video walkthrough showing how the platform handles the specific workflow David mentioned. No meeting needed — just thought it might be useful context as you evaluate options.\n\n[Video link]\n\nHappy to answer any questions, or jump on a quick call if you\'d prefer a live walkthrough.\n\nBest,\n[Your name]\n\nThis is softer than a cold outreach since David is the existing relationship. Want me to adjust or also draft the video script?' },
            ],
            'catchup-pipeline': [
                { role: 'user', text: 'Summarize changes in my pipeline this month' },
                { role: 'agent', text: 'Here\'s your pipeline summary for June 2026:\n\n📈 Pipeline Changes (Jun 1 → Jun 22):\n• Total pipeline: $740K (↑ $80K from May)\n• Weighted forecast: $512K\n• Win rate this month: 67% (3 of 4 closed)\n\n✅ Won this month:\n• DataFlow Inc — Integration Package: $45K (Jun 5)\n• Nexus Corp — Renewal: $28K (Jun 12)\n• Apex Group — Starter License: $15K (Jun 18)\n\n❌ Lost:\n• Orbital Systems — New Business: $95K (Jun 8, lost to competitor)\n\n🔄 Stage advances:\n• Global Tech: Qualification → Negotiation ($320K)\n• BrightPath: Needs Analysis → Proposal ($65K)\n\n⚠️ At risk:\n• Acme Corp Licenses: Close date Jun 30, no response since Jun 14\n• Zenith Solutions: Stalled 28 days\n\nNet: healthy month. Your Q3 quota coverage is at 118% of target. The two at-risk deals could bring it to 92% if lost. Focus on Acme this week?' },
                { role: 'user', text: 'Yes, what should I do about the Acme licenses deal?' },
                { role: 'agent', text: 'Here\'s the Acme Corp — Additional Licenses deal:\n\n• Amount: $80K (50 additional licenses)\n• Stage: Negotiation\n• Close date: Jun 30 (8 days away)\n• Probability: 60%\n• Decision maker: Sarah Chen (VP Sales)\n\nTimeline:\n• Jun 14 — You sent the proposal with volume discount. No reply.\n• Jun 10 — Marcus Johnson (CTO) asked about API rate limits (resolved).\n• Jun 3 — Renewal reminder sent (separate from this deal).\n\n💡 My recommendations:\n\n1. Call Sarah directly — she\'s been responsive to calls historically\n   • Best time: Tomorrow (Mon) 2-4 PM based on past patterns\n\n2. Create urgency without pressure:\n   • The volume discount expires with the quarter\n   • Mention their Enterprise upgrade is contingent on these licenses being active\n\n3. Ask if anything changed:\n   • Budget shifts? Timeline change? Need internal approval?\n\nWant me to draft a voicemail script, or would you prefer a short email nudge?' },
                { role: 'user', text: 'Draft a short email nudge' },
                { role: 'agent', text: 'Here\'s a concise nudge:\n\nTo: Sarah Chen <sarah.chen@acmecorp.com>\nSubject: Re: Additional licenses proposal\n\nHi Sarah,\n\nJust floating this back up — wanted to check if you had a chance to review the proposal I sent last week for the 50 additional licenses.\n\nA few quick notes:\n• The 15% volume discount is locked through end of quarter (Jun 30)\n• I can get onboarding scheduled for early July so your team is up and running quickly\n• Happy to hop on a 10-min call if there are any questions\n\nLet me know if the timeline still works, or if anything has changed on your end.\n\nBest,\n[Your name]\n\nP.S. — This also sets you up nicely for the Enterprise upgrade we discussed at the QBR.\n\nShort, no-pressure, and reminds her of the broader context. Send it?' },
            ],
            'plan-today': [
                { role: 'user', text: 'Plan my work for today' },
                { role: 'agent', text: 'Here\'s your work plan for today (Monday, Jun 22):\n\n🔴 Urgent (do first):\n1. Case #8821 — SSO outage at Global Tech (Critical, SLA expiring)\n   → Follow up with security team on certificate replacement\n\n2. Acme Corp licenses — Close date Jun 30, no response in 8 days\n   → Send email nudge to Sarah Chen\n\n📅 Scheduled:\n3. 10:00 AM — Team standup (15 min)\n4. 2:00 PM — Call with Lisa Wang, Global Tech (contract review)\n5. 3:30 PM — Pipeline review with manager\n\n📋 Should do today:\n6. Update case #8812 (BrightPath) — production fix deploying today\n7. Review Zenith Solutions strategy — consider new contact approach\n8. Prepare talking points for 2:00 PM Global Tech call\n\n🔮 This week:\n• Thursday: Follow-up meeting with Sarah Chen (if scheduled)\n• Friday: Q3 forecast due\n\nWant me to help prepare for any of these?' },
                { role: 'user', text: 'Help me prepare for the Global Tech call at 2' },
                { role: 'agent', text: 'Here\'s your prep for the 2:00 PM call with Lisa Wang (Global Tech):\n\n📋 Meeting context:\n• Purpose: Final contract review before legal sign-off\n• Attendees: You + Lisa Wang (CTO)\n• Duration: 30 min\n\n✅ Key points to cover:\n1. Confirm terms are aligned (they are — verbal agreement Jun 20)\n2. Ask about legal review timeline\n3. Address the SSO outage proactively (shows responsiveness)\n4. Discuss implementation kickoff date (target: mid-July)\n\n⚠️ Watch out for:\n• Lisa may raise the SSO issue — have resolution ETA ready\n• Competitor (ServiceNow) was evaluated in Q1 — don\'t assume it\'s fully off the table\n• Michael Chen (Procurement) hasn\'t been heard from — ask if he has questions\n\n💬 Suggested opening:\n"Hi Lisa, before we dive into the contract — wanted to let you know the SSO issue from this morning is being resolved. New certificate is being issued and should be live within the hour."\n\nWant me to also pull up the latest SOW terms for reference?' },
                { role: 'user', text: 'Yes, pull up the SOW terms' },
                { role: 'agent', text: 'Here are the key terms from the current SOW (v3, sent Jun 15):\n\n📄 Global Tech — Platform Deal SOW:\n\n• Contract value: $320,000/year\n• Term: 3 years ($960K total)\n• Payment: Net 45 (agreed Jun 2 with Michael Chen)\n• Start date: July 15, 2026\n\nIncluded:\n• Enterprise Platform — 500 user licenses\n• API access — Premium tier (unlimited calls)\n• Dedicated CSM + quarterly business reviews\n• Implementation support — 80 hours included\n• 24/7 Priority support\n\nDiscounts applied:\n• 12% multi-year commitment discount\n• 5% existing customer loyalty discount\n• Net discount: 16.4% off list price\n\nPending:\n• Legal review (their side) — no timeline confirmed\n• Security questionnaire — completed, awaiting formal approval\n\nAll terms match what Lisa verbally agreed to. No open items from your side.\n\nAnything else before the call?' },
            ],
            'plan-risk': [
                { role: 'user', text: 'Which of my deals are at risk?' },
                { role: 'agent', text: 'Based on activity patterns, stage duration, and engagement signals, here are your at-risk deals:\n\n🔴 High Risk:\n\n1. Zenith Solutions — New Business ($125K)\n   • Stalled: 28 days in Qualification (avg for this stage: 12 days)\n   • Last activity: Jun 1 (no response to follow-up)\n   • Signal: Contact went dark, no internal champion identified\n   • Recommendation: Try different contact or new approach\n\n🟠 Medium Risk:\n\n2. Acme Corp — Additional Licenses ($80K)\n   • Close date: Jun 30 (8 days away)\n   • Last activity: Jun 14 (proposal sent, no reply)\n   • Signal: Close date at risk, but relationship is strong\n   • Recommendation: Direct call to Sarah Chen this week\n\n✅ Healthy:\n\n3. Global Tech — Platform ($320K): Active, in contract review\n4. BrightPath — Renewal ($65K): On track, 90% probability\n5. Acme Corp — Enterprise Upgrade ($150K): Active, QBR positive\n\nTotal at-risk value: $205K (28% of pipeline)\n\nWhich deal should we focus on first?' },
                { role: 'user', text: 'What would you do about Zenith?' },
                { role: 'agent', text: 'Here\'s my playbook for Zenith Solutions:\n\n🎯 Diagnosis: Classic "ghosting after initial interest" pattern.\n\nDavid Park (your contact) was engaged through the demo but hasn\'t responded in 3 weeks. This usually means one of:\n• Got busy / deprioritized (most likely)\n• Internal pushback we don\'t know about\n• Evaluating a competitor quietly\n\n📋 Recommended actions (in order):\n\n1. This week — Multi-thread:\n   • Reach out to Sarah Kim (VP Ops) — warm intro via David\n   • Or Tom Brooks (Dir. IT) — attended your webinar May 15\n\n2. Change the medium:\n   • LinkedIn message to David (2-3 sentences, casual)\n   • "Hey David, hope things are well. Wanted to check if the project is still on your radar for Q3?"\n\n3. Lower the ask:\n   • Instead of "let\'s schedule a meeting" → "I recorded a 3-min walkthrough based on what you told me — worth a look?"\n\n4. If no response by Jun 30:\n   • Move to nurture track\n   • Set 30-day re-engagement reminder\n   • Don\'t count toward Q3 forecast\n\nWant me to draft the LinkedIn message or the Sarah Kim intro email?' },
                { role: 'user', text: 'Draft the LinkedIn message to David' },
                { role: 'agent', text: 'Here\'s a LinkedIn message for David Park:\n\n---\n\nHey David 👋\n\nHope things are going well at Zenith. I know Q2 gets hectic.\n\nI put together a short video based on the integration workflow we discussed — shows exactly how it handles the data sync challenge you mentioned. Only 3 minutes, no pressure.\n\nWould it be helpful to send it over? Or if priorities have shifted, totally understand — just let me know and I\'ll follow up when the timing\'s better.\n\n---\n\nKey elements:\n• Personal but professional (LinkedIn is more casual)\n• References your specific conversation (shows you listened)\n• Low-commitment offer (video, not a meeting)\n• Gives an easy "not now" exit (preserves relationship)\n• No guilt or "just following up" language\n\nCharacter count: 412 (well within LinkedIn\'s 1,900 limit)\n\nWant me to also draft the Sarah Kim email as a backup plan?' },
            ],
            'plan-meeting': [
                { role: 'user', text: 'Help me prepare for my next meeting' },
                { role: 'agent', text: 'Your next meeting:\n\n📅 Today, 2:00 PM — Global Tech: Contract Review\n• With: Lisa Wang (CTO)\n• Duration: 30 min\n• Context: Final review before legal sign-off on $320K platform deal\n\n🎯 Meeting objective:\nConfirm all terms are aligned and get a timeline for legal completion.\n\n📋 Prep checklist:\n✅ SOW v3 sent (Jun 15) — all terms agreed\n✅ Payment terms resolved (Net 45)\n✅ Security questionnaire completed\n⚠️ SSO outage this morning — address proactively\n❓ Legal review timeline — need to ask\n❓ Michael Chen (Procurement) — any questions?\n\n💬 Suggested agenda:\n1. Open: Acknowledge SSO issue + resolution status (2 min)\n2. Confirm: Terms recap — no open items (5 min)\n3. Discuss: Legal review timeline + any blockers (10 min)\n4. Plan: Implementation kickoff date + next steps (10 min)\n5. Close: Action items + follow-up cadence (3 min)\n\nWant me to expand on any section, or pull up related data?' },
                { role: 'user', text: 'What should I know about Lisa before the call?' },
                { role: 'agent', text: 'Here\'s your relationship brief on Lisa Wang:\n\n👤 Lisa Wang — CTO, Global Tech\n• Tenure: 4 years at Global Tech (promoted to CTO 18 months ago)\n• Reports to: CEO (David Mitchell)\n• Team size: ~120 across engineering, security, and IT\n\n📊 Interaction history with you:\n• 8 meetings over 4 months (avg 1 every 2 weeks)\n• Prefers: Concise, data-driven conversations\n• Pet peeve: Meetings that could be emails\n• Communication style: Direct, asks pointed questions\n\n💡 What motivates her:\n• Consolidating vendors (they have 40+ SaaS tools)\n• Engineering velocity — wants less tool-switching\n• Board visibility — reports quarterly on tech ROI\n\n🤝 Relationship health: Strong\n• She championed this deal internally\n• Verbal agreement given Jun 20\n• Responded within hours to your last 3 emails\n\n⚠️ Watch for:\n• She\'ll likely bring up the SSO outage — address it first\n• If legal is slow, she may ask you to "talk to our legal directly"\n• She values your responsiveness — the fast SSO triage helps\n\nAnything else you want to know?' },
                { role: 'user', text: 'That\'s great, I feel prepared. Thanks!' },
                { role: 'agent', text: 'You\'re all set! Quick summary of your call playbook:\n\n1. Lead with the SSO fix (builds trust)\n2. Keep the contract recap brief (she hates redundancy)\n3. Ask for a specific legal timeline\n4. Propose July 15 implementation kickoff\n\nGood luck at 2:00 — this deal is in great shape. 💪\n\nAfter the call, I can help you:\n• Draft the follow-up email with action items\n• Update the opportunity stage if it advances\n• Notify your manager of the progress\n\nJust ask when you\'re back!' },
            ],
        };
    }

    // ─── Conversation state ──────────────────────────────────────────
    _inConversation = false;
    _chatMessages = [];
    _conversationScript = [];
    _scriptIndex = 0;
    _isTyping = false;
    _isSendDisabled = true;
    _showOnboardingCards = false;

    get inConversation() {
        return this._inConversation;
    }

    get chatMessages() {
        return this._chatMessages;
    }

    get isTyping() {
        return this._isTyping;
    }

    get isSendDisabled() {
        return this._isSendDisabled;
    }

    get showOnboardingCards() {
        return this._showOnboardingCards;
    }

    // ─── Dropdown toggles ──────────────────────────────────────────────
    handleFindToggle() {
        this.isFindOpen = !this.isFindOpen;
        this.isCatchUpOpen = false;
        this.isPlanOpen = false;
    }

    handleCatchUpToggle() {
        this.isCatchUpOpen = !this.isCatchUpOpen;
        this.isFindOpen = false;
        this.isPlanOpen = false;
    }

    handlePlanToggle() {
        this.isPlanOpen = !this.isPlanOpen;
        this.isFindOpen = false;
        this.isCatchUpOpen = false;
    }

    /** When a suggested prompt is clicked, start the scripted conversation. */
    handlePromptClick(event) {
        const id = event.currentTarget.dataset.id;
        const allItems = [...this.findItems, ...this.catchUpItems, ...this.planItems];
        const selected = allItems.find((i) => i.id === id);
        if (selected && selected.scriptId) {
            this._startConversation(selected.scriptId);
        }
        this._closeAll();
    }

    /** Start a scripted conversation */
    _startConversation(scriptId) {
        const script = this._scripts[scriptId];
        if (!script) return;

        this._inConversation = true;
        this._conversationScript = script;
        this._scriptIndex = 0;
        this._chatMessages = [];
        this._isSendDisabled = true;
        this._showOnboardingCards = false;
        this._advanceScript();
    }

    /** Start onboarding conversation with two AI messages and option cards */
    _startOnboardingConversation() {
        this._inConversation = true;
        this._conversationScript = [];
        this._scriptIndex = 0;
        this._chatMessages = [];
        this._isSendDisabled = true;
        this._showOnboardingCards = false;

        // Auto-play first AI message
        this._isTyping = true;
        this._scrollChatToBottom();
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this._isTyping = false;
            const msg1 = {
                role: 'agent',
                text: 'I\'m Coworker — I\'m here to help you get the most out of Salesforce, at whatever pace works for you.',
                bubbleClass: 'chat-bubble chat-bubble_agent',
                id: 'msg-0',
                showAvatar: true
            };
            this._chatMessages = [msg1];
            this._scrollChatToBottom();

            // Auto-play second AI message
            this._isTyping = true;
            // eslint-disable-next-line @lwc/lwc/no-async-operation
            setTimeout(() => {
                this._isTyping = false;
                const msg2 = {
                    role: 'agent',
                    text: 'Everyone starts somewhere different. How can I help you get started?',
                    bubbleClass: 'chat-bubble chat-bubble_agent',
                    id: 'msg-1',
                    showFeedback: true,
                    showAvatar: true
                };
                this._chatMessages = [...this._chatMessages, msg2];
                this._scrollChatToBottom();

                // Show onboarding cards after second message
                // eslint-disable-next-line @lwc/lwc/no-async-operation
                setTimeout(() => {
                    this._showOnboardingCards = true;
                    this._scrollChatToBottom();
                }, 300);
            }, 1500);
        }, 1500);
    }

    /** Advance through the script */
    _advanceScript() {
        if (this._scriptIndex >= this._conversationScript.length) return;

        const step = this._conversationScript[this._scriptIndex];
        this._scriptIndex++;

        const bubbleClass = step.role === 'user'
            ? 'chat-bubble chat-bubble_user'
            : 'chat-bubble chat-bubble_agent';

        if (step.role === 'user') {
            this._chatMessages = [...this._chatMessages, { ...step, bubbleClass, id: `msg-${this._chatMessages.length}` }];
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
            this._chatMessages = [...this._chatMessages, { ...step, bubbleClass, id: `msg-${this._chatMessages.length}` }];
            this._scrollChatToBottom();
            this._queueNextUserMessage();
        }
    }

    /** Pre-populate the textarea with the next scripted user message */
    _queueNextUserMessage() {
        if (this._scriptIndex >= this._conversationScript.length) {
            this._fastForwardUsage();
            return;
        }

        const next = this._conversationScript[this._scriptIndex];
        if (next.role === 'user') {
            // eslint-disable-next-line @lwc/lwc/no-async-operation
            setTimeout(() => {
                const textarea = this.template.querySelector('.coworker-conv__textarea');
                if (textarea) {
                    textarea.value = next.text;
                    this._isSendDisabled = false;
                }
            }, 100);
        }
    }

    _scrollChatToBottom() {
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            const container = this.template.querySelector('.coworker-conv__messages');
            if (container) {
                container.scrollTop = container.scrollHeight;
            }
        }, 50);
    }

    handleConvKeydown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.handleConvSend();
        }
    }

    handleConvInput(event) {
        const textarea = event.target;
        this._isSendDisabled = !textarea.value.trim();
    }

    handleConvSend() {
        const textarea = this.template.querySelector('.coworker-conv__textarea');
        if (!textarea?.value?.trim()) return;
        if (this.isAtLimit) return;

        this._incrementUsage();

        if (this._inConversation && this._scriptIndex < this._conversationScript.length) {
            textarea.value = '';
            this._isSendDisabled = true;
            this._advanceScript();
        } else {
            textarea.value = '';
            this._isSendDisabled = true;
        }
    }

    handleBackToHome() {
        this._inConversation = false;
        this._chatMessages = [];
        this._conversationScript = [];
        this._scriptIndex = 0;
    }

    handleKeydown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.handleSubmit();
        }
    }

    handleSubmit() {
        const textarea = this.template.querySelector('.coworker__textarea');
        if (textarea?.value?.trim()) {
            // eslint-disable-next-line no-console
            console.info('[coworker] prompt submitted:', textarea.value.trim());
            // Start onboarding conversation
            this._startOnboardingConversation();
        }
    }

    handleFeedbackClick(event) {
        event.preventDefault();
        // eslint-disable-next-line no-console
        console.info('[coworker] feedback link clicked');
    }

    // ─── Credit Limit / Usage ─────────────────────────────────────────

    _messagesUsed = 0;
    _hitLimitInConversation = false;

    _initUsage() {
        // Default to normal (0) on fresh load — prototype starts clean
        localStorage.removeItem(USAGE_KEY);
        this._messagesUsed = 0;
    }

    _incrementUsage() {
        this._messagesUsed = Math.min(this._messagesUsed + 1, TOTAL_MESSAGES);
        localStorage.setItem(USAGE_KEY, String(this._messagesUsed));
        if (this._messagesUsed >= TOTAL_MESSAGES) {
            this._hitLimitInConversation = true;
            this._clearTextareas();
        }
    }

    _clearTextareas() {
        const conv = this.template.querySelector('.coworker-conv__textarea');
        if (conv) conv.value = '';
        const home = this.template.querySelector('.coworker__textarea');
        if (home) home.value = '';
    }

    _fastForwardUsage() {
        if (this._messagesUsed < TOTAL_MESSAGES * APPROACHING_THRESHOLD) {
            this._messagesUsed = Math.ceil(TOTAL_MESSAGES * APPROACHING_THRESHOLD);
        } else if (this._messagesUsed < TOTAL_MESSAGES * WARNING_THRESHOLD) {
            this._messagesUsed = Math.ceil(TOTAL_MESSAGES * WARNING_THRESHOLD);
        } else if (this._messagesUsed < TOTAL_MESSAGES - 1) {
            this._messagesUsed = TOTAL_MESSAGES - 1;
        }
        localStorage.setItem(USAGE_KEY, String(this._messagesUsed));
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

    get totalMessages() {
        return TOTAL_MESSAGES;
    }

    // ─── Unified conversation dock ───────────────────────────────────

    /** CSS class for the home page dock (rounded container variant) */
    get homeDockClass() {
        if (this.isAtLimit) return 'conv-dock conv-dock_home conv-dock_limit';
        if (this.isWarning) return 'conv-dock conv-dock_home conv-dock_warning';
        if (this.isApproaching) return 'conv-dock conv-dock_home conv-dock_approaching';
        return 'conv-dock conv-dock_home';
    }

    /** CSS class for the dock container — shifts visual treatment by state */
    get convDockClass() {
        if (this.isAtLimit) return 'conv-dock conv-dock_limit';
        if (this.isWarning) return 'conv-dock conv-dock_warning';
        if (this.isApproaching) return 'conv-dock conv-dock_approaching';
        return 'conv-dock';
    }

    /** Show the integrated progress bar when approaching or warning (not at limit) */
    get showDockProgress() {
        return this.isApproaching || this.isWarning;
    }

    /** Fill class for the dock progress bar */
    get dockProgressFillClass() {
        if (this.isAtLimit) return 'conv-dock__progress-fill conv-dock__progress-fill_limit';
        if (this.isWarning) return 'conv-dock__progress-fill conv-dock__progress-fill_warning';
        return 'conv-dock__progress-fill';
    }

    get usageBarFillStyle() {
        return `width: ${this.usagePercent}%`;
    }

    /** Show the small usage text inside the dock */
    get showDockUsageText() {
        return this.isApproaching || this.isWarning;
    }

    /** CSS class for the usage text label */
    get dockUsageTextClass() {
        if (this.isWarning) return 'conv-dock__usage-text conv-dock__usage-text_warning';
        return 'conv-dock__usage-text';
    }

    /** The usage label shown below the textarea */
    get dockUsageLabel() {
        const remaining = this.messagesRemaining;
        if (this.isWarning) {
            return remaining === 1
                ? '1 message remaining'
                : `${remaining} messages remaining`;
        }
        return `${remaining} of ${TOTAL_MESSAGES} remaining`;
    }

    /** Message shown in the limit footer */
    get limitFooterMessage() {
        return `Monthly limit reached · Resets July 1`;
    }

    get showInlineLimit() {
        return this.isAtLimit && this._hitLimitInConversation;
    }

    get showAtLimitFull() {
        return this._aiEnabled && this.isAtLimit && !this._hitLimitInConversation;
    }

    get showConvInput() {
        return !this.isAtLimit;
    }

    handleUpgrade() {
        // eslint-disable-next-line no-console
        console.info('[coworker] Upgrade button clicked');
    }

    // ─── Prototype controls ──────────────────────────────────────────

    _isProtoMenuOpen = false;

    get showPrototypeControls() {
        // Prototype affordance: always expose the limit-state controls, even
        // before AI is enabled, so the limit states can be previewed without
        // sitting through the setup flow. Each limit handler bypasses setup
        // (see _ensureEnabledForPreview). Not how it behaves in production.
        return true;
    }

    get isProtoMenuOpen() {
        return this._isProtoMenuOpen;
    }

    handleProtoToggle() {
        this._isProtoMenuOpen = !this._isProtoMenuOpen;
    }

    get protoActiveState() {
        if (this.isAtLimit && this._hitLimitInConversation) return 'atlimit-inline';
        if (this.isAtLimit) return 'atlimit-full';
        if (this.isWarning) return 'warning';
        if (this.isApproaching) return 'approaching';
        return 'normal';
    }

    get protoNormalClass() {
        return this.protoActiveState === 'normal'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get protoApproachingClass() {
        return this.protoActiveState === 'approaching'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get protoWarningClass() {
        return this.protoActiveState === 'warning'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get protoAtLimitInlineClass() {
        return this.protoActiveState === 'atlimit-inline'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get protoAtLimitFullClass() {
        return this.protoActiveState === 'atlimit-full'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    /** Broadcast usage state to panel so both stay in sync */
    _broadcastUsage(hitInConversation) {
        window.dispatchEvent(new CustomEvent(USAGE_CHANGE_EVENT, {
            detail: {
                messagesUsed: this._messagesUsed,
                hitLimitInConversation: hitInConversation,
                source: 'coworker'
            }
        }));
    }

    /**
     * Prototype shortcut: jump straight into the enabled experience so a
     * limit state can be previewed without stepping through setup. Marks AI
     * enabled and broadcasts 'chat' so the panel stays in sync. No-op once
     * already enabled. Not production behavior — real orgs must be set up.
     */
    _ensureEnabledForPreview() {
        if (this._aiEnabled) return;
        localStorage.setItem(AI_ENABLED_KEY, 'true');
        this._aiEnabled = true;
        this._setupState = 'chat';
        this._broadcastState('chat');
    }

    handleSetNormal() {
        this._ensureEnabledForPreview();
        this._messagesUsed = 0;
        this._hitLimitInConversation = false;
        localStorage.setItem(USAGE_KEY, '0');
        this._broadcastUsage(false);
        this._isProtoMenuOpen = false;
    }

    handleSetApproaching() {
        this._ensureEnabledForPreview();
        this._messagesUsed = Math.ceil(TOTAL_MESSAGES * APPROACHING_THRESHOLD);
        localStorage.setItem(USAGE_KEY, String(this._messagesUsed));
        this._broadcastUsage(false);
        this._isProtoMenuOpen = false;
    }

    handleSetWarning() {
        this._ensureEnabledForPreview();
        this._messagesUsed = Math.ceil(TOTAL_MESSAGES * WARNING_THRESHOLD);
        localStorage.setItem(USAGE_KEY, String(this._messagesUsed));
        this._broadcastUsage(false);
        this._isProtoMenuOpen = false;
    }

    handleSetAtLimitInline() {
        this._ensureEnabledForPreview();
        this._messagesUsed = TOTAL_MESSAGES;
        localStorage.setItem(USAGE_KEY, String(this._messagesUsed));
        this._hitLimitInConversation = true;
        if (!this._inConversation) {
            this._startConversation('find-opps');
        }
        this._clearTextareas();
        this._broadcastUsage(true);
        this._isProtoMenuOpen = false;
    }

    handleSetAtLimitFull() {
        this._ensureEnabledForPreview();
        this._messagesUsed = TOTAL_MESSAGES;
        localStorage.setItem(USAGE_KEY, String(this._messagesUsed));
        this._hitLimitInConversation = false;
        this._inConversation = false;
        this._clearTextareas();
        this._broadcastUsage(false);
        this._isProtoMenuOpen = false;
    }

    // ─── Prototype: reset ────────────────────────────────────────────
    handleRestart() {
        localStorage.removeItem(AI_ENABLED_KEY);
        localStorage.removeItem(PANEL_STATE_KEY);
        localStorage.removeItem(USAGE_KEY);
        this._aiEnabled = false;
        this._setupState = 'turnon';
        this._messagesUsed = 0;
        this._hitLimitInConversation = false;
        this._inConversation = false;
        this._chatMessages = [];
        window.dispatchEvent(new CustomEvent(STATE_CHANGE_EVENT, {
            detail: { state: 'turnon', source: 'coworker' }
        }));
    }

    // ─── Getting Started nudge ─────────────────────────────────────────

    _nudgeStyle = 'pill';

    _initNudgeStyle() {
        const saved = localStorage.getItem('proto-kit-gs-nudge');
        if (saved) {
            try {
                this._nudgeStyle = JSON.parse(saved).style || 'pill';
            } catch (e) { /* ignore */ }
        }
        this._handleNudgeChangeBound = this._handleNudgeStyleChange.bind(this);
        window.addEventListener('gs-nudge-change', this._handleNudgeChangeBound);
    }

    _handleNudgeStyleChange(event) {
        this._nudgeStyle = event.detail?.style || 'pill';
    }

    /** Show any nudge when AI is enabled and on the home screen */
    get showNudge() {
        return this._aiEnabled && !this._inConversation && !this.isAtLimit && this._nudgeStyle !== 'hidden';
    }

    get showNudgePill() {
        return this.showNudge && this._nudgeStyle === 'pill';
    }

    get showNudgeTextLink() {
        return this.showNudge && this._nudgeStyle === 'text-link';
    }

    get showNudgeBanner() {
        return this._aiEnabled && !this._inConversation && !this.isAtLimit && this._nudgeStyle === 'banner';
    }

    handleNudgeGettingStarted() {
        // Navigate to Home page and tell it to activate Getting Started tab
        navigate('/');
        // Dispatch after a tick so the Home page has time to mount
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            window.dispatchEvent(new CustomEvent('activate-getting-started'));
        }, 100);
    }

    // ─── Access persona (which setup screen an end user sees) ─────────
    //   'admin'   — admin persona: sees the "Turn on AI" consent screen
    //               and can self-enable via "Agree and Enable"
    //   'enduser' — end-user persona: sees the "ask your admin" screen
    _accessMode = 'admin';

    _initAccessMode() {
        const saved = localStorage.getItem(ACCESS_KEY);
        if (saved === 'admin' || saved === 'enduser') {
            this._accessMode = saved;
        }
        this._handleAccessChangeBound = this._handleAccessModeChange.bind(this);
        window.addEventListener(ACCESS_CHANGE_EVENT, this._handleAccessChangeBound);
    }

    _handleAccessModeChange(event) {
        this._accessMode = event.detail?.mode === 'enduser' ? 'enduser' : 'admin';
    }

    // ─── IA Options panel ────────────────────────────────────────────
    _isIaOptionsOpen = false;

    get isIaOptionsOpen() {
        return this._isIaOptionsOpen;
    }

    handleIaOptionsToggle() {
        this._isIaOptionsOpen = !this._isIaOptionsOpen;
    }

    handleIaOptionsClose() {
        this._isIaOptionsOpen = false;
    }

    _handleDocClick(event) {
        if (!this.isFindOpen && !this.isCatchUpOpen && !this.isPlanOpen) return;
        const path = event.composedPath ? event.composedPath() : [];
        const host = this.template.host;
        if (!path.includes(host)) {
            this._closeAll();
        }
    }

    _closeAll() {
        this.isFindOpen = false;
        this.isCatchUpOpen = false;
        this.isPlanOpen = false;
    }

    // ─── Onboarding card handlers ────────────────────────────────────
    handleOnboardingSetup() {
        // eslint-disable-next-line no-console
        console.info('[coworker] Onboarding: Help me set up');
        // For now, just log - can be extended with actual flow later
    }

    handleOnboardingTour() {
        // eslint-disable-next-line no-console
        console.info('[coworker] Onboarding: Show me around');
        // For now, just log - can be extended with actual flow later
    }

    handleOnboardingEmailCampaign() {
        // eslint-disable-next-line no-console
        console.info('[coworker] Onboarding: Create email campaign');

        // Clear chat history and hide onboarding cards
        this._chatMessages = [];
        this._showOnboardingCards = false;

        // Show loading animation
        this._isTyping = true;
        this._scrollChatToBottom();

        // After brief delay, show marketing agent message
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this._isTyping = false;
            const msg = {
                role: 'agent',
                text: 'Hi! I\'m your marketing agent. I can help you create and send email campaigns. What would you like to create today?',
                bubbleClass: 'chat-bubble chat-bubble_agent',
                id: 'msg-marketing-0',
                showAvatar: true
            };
            this._chatMessages = [msg];
            this._scrollChatToBottom();
        }, 1500);
    }
}
