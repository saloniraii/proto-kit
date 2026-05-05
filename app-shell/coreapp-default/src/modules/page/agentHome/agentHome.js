import { LightningElement } from 'lwc';

export default class AgentHome extends LightningElement {
    userName = 'Patrick';
    showAgentInsight = true;
    showConversation = false;
    conversationMessages = [];
    userInput = '';
    isAgentTyping = false;
    agentActivated = false;
    quickReplies = [];

    // Mock CRM data the agent "sees"
    dormantLeadsCount = 47;
    dormantDays = 60;
    topProspects = [
        { id: '1', name: 'Tom Brown', company: 'Acme Corp', title: 'VP Engineering', lastContact: '63 days ago', status: 'dormant' },
        { id: '2', name: 'Sarah Kim', company: 'Hypertech', title: 'Head of Ops', lastContact: '71 days ago', status: 'dormant' },
        { id: '3', name: 'Jamie Chen', company: 'Foogle', title: 'Director of Sales', lastContact: '58 days ago', status: 'dormant' },
        { id: '4', name: 'Marcus Lee', company: 'Whole Snacks', title: 'CEO', lastContact: '90 days ago', status: 'dormant' },
        { id: '5', name: 'Dana Patel', company: 'NovaBuild', title: 'CTO', lastContact: '65 days ago', status: 'dormant' },
    ];

    // Metrics
    meetingsBooked = 11;
    meetingsChange = '+2 last wk';
    pipelineCoverage = '68%';
    pipelineChange = '+5% last wk';

    // Conversational setup state
    setupStep = 'idle'; // idle | knowledge | tone | sequence | schedule | prospects | preview | activate
    agentTone = 'casual';
    followUpIntensity = 'standard';
    previewContactIndex = 0;

    get greeting() {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    }

    get insightMessage() {
        return `I found ${this.dormantLeadsCount} leads that haven't been touched in ${this.dormantDays}+ days. Want me to draft a re-engagement campaign?`;
    }

    get currentPreviewContact() {
        return this.topProspects[this.previewContactIndex];
    }

    get previewEmail() {
        const contact = this.currentPreviewContact;
        if (!contact) return {};
        return {
            to: `${contact.name.toLowerCase().replace(' ', '.')}@${contact.company.toLowerCase().replace(' ', '')}.com`,
            subject: `Quick thought`,
            body: `Hi ${contact.name.split(' ')[0]},\n\nI came across ${contact.company} and thought it might be worth a look. We help sales teams stop chasing data across five different tools — everything lives in one place with Meridian.\n\nWould you be open to a quick 15-minute call this week?\n\nBest,\n${this.userName}`,
        };
    }

    get previewContactCounter() {
        return `${this.previewContactIndex + 1} of ${this.topProspects.length}`;
    }

    get nextDisabled() {
        return this.previewContactIndex >= this.topProspects.length - 1;
    }

    get prevDisabled() {
        return this.previewContactIndex <= 0;
    }

    get showPreview() {
        return this.setupStep === 'preview';
    }

    get isSetupActive() {
        return this.setupStep !== 'idle' && !this.agentActivated;
    }

    get showContextPanel() {
        return this.isSetupActive && !this.showPreview;
    }

    get showLeadsTable() {
        return !this.showConversation;
    }

    get hasQuickReplies() {
        return this.quickReplies && this.quickReplies.length > 0;
    }

    handleStartConversation() {
        this.showAgentInsight = false;
        this.showConversation = true;
        this.setupStep = 'knowledge';
        this._addAgentMessage(`Great! Let me set up a re-engagement campaign for those ${this.dormantLeadsCount} dormant leads.\n\nFirst — what should I know about your business? This helps me write outreach that sounds like you, not a robot.`);
    }

    handleDismissInsight() {
        this.showAgentInsight = false;
    }

    handleUserInput(event) {
        this.userInput = event.target.value;
    }

    handleKeyPress(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.handleSendMessage();
        }
    }

    handleSendMessage() {
        const msg = this.userInput?.trim();
        if (!msg) return;

        this._addUserMessage(msg);
        this.userInput = '';
        this.quickReplies = [];
        this.isAgentTyping = true;

        // Simulate agent response based on setup step
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this.isAgentTyping = false;
            this._handleAgentResponse(msg);
        }, 1200);
    }

    _handleAgentResponse(userMsg) {
        const chip = 'quick-reply-chip';
        const primary = 'quick-reply-chip quick-reply-primary';

        if (this.setupStep === 'knowledge') {
            this._addAgentMessage(`Got it — I'll use that to personalize outreach.\n\nNext up: what tone should the emails have? For example, a casual opener might sound like:\n"Hey Tom, I came across Acme Corp and thought it might be worth a quick chat..."\n\nWhat feels right for your audience?`);
            this.setupStep = 'tone';
            this.quickReplies = [
                { id: 'tone-casual', label: 'Casual and friendly', chipClass: chip },
                { id: 'tone-formal', label: 'Polished and professional', chipClass: chip },
                { id: 'tone-witty', label: 'Witty and clever', chipClass: chip },
                { id: 'tone-direct', label: 'Short and direct', chipClass: chip },
            ];
        } else if (this.setupStep === 'tone') {
            const lower = userMsg.toLowerCase();
            let toneDesc = 'casual and friendly';
            let example = '"Hey Tom, I came across Acme Corp and thought it might be worth a quick chat..."';
            if (lower.includes('formal') || lower.includes('professional') || lower.includes('polished')) {
                toneDesc = 'polished and professional';
                example = '"Dear Tom, I wanted to reach out regarding a solution that may complement Acme Corp\'s current infrastructure..."';
            } else if (lower.includes('witty') || lower.includes('clever')) {
                toneDesc = 'witty and clever';
                example = '"Tom — I just saved a sales team 5 hours a week. Their biggest regret? Not starting sooner. Got 15 min to see if Acme Corp could be next?"';
            } else if (lower.includes('short') || lower.includes('direct')) {
                toneDesc = 'short and direct';
                example = '"Tom — quick thought on Acme Corp. 15 min this week?"';
            }
            this._addAgentMessage(`Love it — I'll go with ${toneDesc}. Here's how that sounds:\n${example}\n\nNow let's talk follow-up cadence. How persistent should I be if they don't reply?`);
            this.setupStep = 'sequence';
            this.quickReplies = [
                { id: 'seq-light', label: 'Light touch (1 follow-up after 7 days)', chipClass: chip },
                { id: 'seq-standard', label: 'Standard (3 follow-ups over 10 days)', chipClass: chip },
                { id: 'seq-aggressive', label: 'Aggressive (5 follow-ups over 14 days)', chipClass: chip },
                { id: 'seq-custom', label: 'Let me set custom timing', chipClass: chip },
            ];
        } else if (this.setupStep === 'sequence') {
            const lower = userMsg.toLowerCase();
            let seqDesc = 'standard cadence (3 follow-ups over 10 days)';
            if (lower.includes('light') || lower.includes('1 follow')) {
                seqDesc = 'a light touch — one gentle follow-up after 7 days';
            } else if (lower.includes('aggressive') || lower.includes('5 follow')) {
                seqDesc = 'an aggressive cadence — 5 follow-ups over 14 days';
            }
            this._addAgentMessage(`Got it — I'll use ${seqDesc}.\n\nOne more thing: when should I send these, and what happens if someone wants to meet?\n\nI can connect to your calendar so if a lead replies "yes," I'll automatically suggest open times — no back-and-forth needed.`);
            this.setupStep = 'schedule';
            this.quickReplies = [
                { id: 'sched-connect', label: 'Connect my calendar', chipClass: chip },
                { id: 'sched-manual', label: 'I\'ll handle meetings manually', chipClass: chip },
                { id: 'sched-mornings', label: 'Send emails in the morning only', chipClass: chip },
                { id: 'sched-anytime', label: 'Send anytime during business hours', chipClass: chip },
            ];
        } else if (this.setupStep === 'schedule') {
            const lower = userMsg.toLowerCase();
            let schedDesc = '';
            if (lower.includes('connect') || lower.includes('calendar')) {
                schedDesc = `I'll connect to your calendar. When a lead says "yes," I'll propose times that work for you — they'll see a clean booking link, no scheduling ping-pong.`;
            } else if (lower.includes('manual') || lower.includes('handle')) {
                schedDesc = `No problem — I'll flag warm replies so you can schedule meetings yourself. You'll get a notification the moment someone shows interest.`;
            } else if (lower.includes('morning')) {
                schedDesc = `I'll only send between 8–11 AM in each lead's timezone. Mornings tend to get better open rates anyway.`;
            } else {
                schedDesc = `I'll send during standard business hours (8 AM–5 PM) in each lead's timezone.`;
            }
            this._addAgentMessage(`${schedDesc}\n\nEmails will go out from ${this.userName}'s name and address.\n\nAlright — which leads should I work on?`);
            this.setupStep = 'prospects';
            this.quickReplies = [
                { id: 'pros-unresponsive', label: 'Unresponsive prospects (5+ days)', chipClass: chip },
                { id: 'pros-all', label: `All ${this.dormantLeadsCount} dormant leads`, chipClass: chip },
                { id: 'pros-custom', label: 'Let me pick specific ones', chipClass: chip },
            ];
        } else if (this.setupStep === 'prospects') {
            this._addAgentMessage(`Got it. Before anything goes out, let me show you exactly what each person will receive.\n\nI wrote these from scratch for each lead — based on their role, company, and how long it's been since you last spoke. No templates, no mail-merge. Each one is unique.\n\nUse the arrows in the preview panel to browse through them. Nothing sends until you say so.`);
            this.setupStep = 'preview';
            this.quickReplies = [];
            this._schedulePreviewFollowup();
        } else if (this.setupStep === 'preview') {
            if (userMsg.toLowerCase().includes('activ') || userMsg.toLowerCase().includes('happy') || userMsg.toLowerCase().includes('go') || userMsg.toLowerCase().includes('great') || userMsg.toLowerCase().includes('launch') || userMsg.toLowerCase().includes('yes')) {
                this._addAgentMessage(`Your agent is now live! I'll start reaching out to your ${this.dormantLeadsCount} dormant leads over the next few days — spacing them naturally so nothing feels like a blast.\n\nYou can check progress anytime in the AI Team dashboard. I'll notify you immediately if someone replies warmly or books a meeting.`);
                this.agentActivated = true;
                this.setupStep = 'idle';
                this.quickReplies = [];
            } else {
                this._addAgentMessage(`Of course — what would you like me to adjust? I'll regenerate the previews so you can see the changes before anything goes out.`);
                this.quickReplies = [
                    { id: 'prev-tone-change', label: 'Change the tone', chipClass: chip },
                    { id: 'prev-shorter', label: 'Make them shorter', chipClass: chip },
                    { id: 'prev-subject', label: 'Try different subject lines', chipClass: chip },
                    { id: 'prev-skip', label: 'Skip some contacts', chipClass: chip },
                    { id: 'prev-activate', label: 'Actually, let\'s activate', chipClass: primary },
                ];
            }
        }
    }

    handleQuickReply(event) {
        const label = event.target.dataset.label;
        if (!label) return;
        this._addUserMessage(label);
        this.quickReplies = [];
        this.isAgentTyping = true;
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this.isAgentTyping = false;
            this._handleAgentResponse(label);
        }, 1200);
    }

    _schedulePreviewFollowup() {
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            if (this.setupStep === 'preview') {
                this.isAgentTyping = true;
                // eslint-disable-next-line @lwc/lwc/no-async-operation
                setTimeout(() => {
                    this.isAgentTyping = false;
                    this._addAgentMessage(`Take your time — browse all 5 previews. When you're ready:\n\n• Activate to start sending these over the next few days\n• Or tell me what to change — I can adjust tone, length, subject lines, or skip specific people`);
                    this.quickReplies = [
                        { id: 'prev-activate', label: 'I\'m happy with these — activate the agent', chipClass: 'quick-reply-chip quick-reply-primary' },
                        { id: 'prev-change', label: 'I\'d like to make some changes', chipClass: 'quick-reply-chip' },
                    ];
                }, 1200);
            }
        }, 4000);
    }

    handleNextContact() {
        if (!this.nextDisabled) {
            this.previewContactIndex++;
        }
    }

    handlePrevContact() {
        if (!this.prevDisabled) {
            this.previewContactIndex--;
        }
    }

    _addAgentMessage(text) {
        this.conversationMessages = [
            ...this.conversationMessages,
            { id: Date.now().toString(), sender: 'agent', text, isAgent: true, isUser: false, cssClass: 'message agent-message' }
        ];
    }

    _addUserMessage(text) {
        this.conversationMessages = [
            ...this.conversationMessages,
            { id: Date.now().toString(), sender: 'user', text, isAgent: false, isUser: true, cssClass: 'message user-message' }
        ];
    }
}
