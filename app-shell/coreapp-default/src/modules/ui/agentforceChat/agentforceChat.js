import { LightningElement, track } from 'lwc';

const SYSTEM_PROMPT = `You are Agentforce, a helpful AI assistant built into Salesforce. You help sales reps and small business owners with their CRM tasks.

You have a tool called "show_contact_card" that renders a visual contact card preview in the chat. Use it whenever you have extracted contact details from the user's message — even partial details. The card will show populated fields and placeholder text for missing ones.

When the user asks to create a contact and provides information:
1. Call show_contact_card with whatever fields you can extract
2. In your text response, acknowledge what you found, ask for any required missing information (Last Name is always required, Account is important), and hint at optional fields that would enrich the record (title, email, etc.)

Be conversational and helpful. Don't just list fields mechanically — weave it into natural dialogue. Keep responses concise (2-3 short paragraphs). Use bold for emphasis sparingly.`;

const TOOLS = [
    {
        type: 'function',
        function: {
            name: 'show_contact_card',
            description: 'Display a visual contact card preview in the chat with the information extracted so far. Use this when the user is creating or updating a contact and you have extracted any details. Fields left null will appear as placeholders on the card.',
            parameters: {
                type: 'object',
                properties: {
                    first_name: { type: 'string', description: 'Contact first name' },
                    last_name: { type: 'string', description: 'Contact last name' },
                    title: { type: 'string', description: 'Job title or role' },
                    company: { type: 'string', description: 'Company name' },
                    email: { type: 'string', description: 'Email address' },
                    phone: { type: 'string', description: 'Phone number' },
                    account: { type: 'string', description: 'Salesforce Account to associate' }
                },
                required: []
            }
        }
    }
];

export default class AgentforceChat extends LightningElement {
    @track messages = [];
    _inputValue = '';
    _isTyping = false;
    _conversationHistory = [];

    get showWelcome() {
        return this.messages.length === 0 && !this._isTyping;
    }

    get showConversation() {
        return this.messages.length > 0 || this._isTyping;
    }

    get isTyping() {
        return this._isTyping;
    }

    handleInputChange(event) {
        this._inputValue = event.target.value;
    }

    handleKeyDown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.sendMessage();
        }
    }

    handleSend() {
        this.sendMessage();
    }

    async sendMessage() {
        const text = this._inputValue.trim();
        if (!text || this._isTyping) return;

        this.messages = [...this.messages, { id: Date.now(), text, role: 'user' }];
        this._inputValue = '';

        const inputEl = this.template.querySelector('.agentforce-chat__input');
        if (inputEl) inputEl.value = '';

        this._conversationHistory.push({ role: 'user', content: text });
        this._isTyping = true;
        this.scrollToBottom();

        try {
            const assistantMessages = await this._callLLM();
            for (const msg of assistantMessages) {
                this.messages = [...this.messages, msg];
            }
        } catch (err) {
            this.messages = [...this.messages, {
                id: Date.now(),
                text: `I'm having trouble connecting right now. (${err.message})`,
                role: 'agent'
            }];
        } finally {
            this._isTyping = false;
            this.scrollToBottom();
        }
    }

    async _callLLM() {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    ...this._conversationHistory
                ],
                tools: TOOLS,
                stream: false
            })
        });

        if (!response.ok) {
            throw new Error(`Gateway returned ${response.status}`);
        }

        const data = await response.json();
        const choice = data.choices?.[0];
        const resultMessages = [];

        if (choice?.finish_reason === 'tool_calls' || choice?.message?.tool_calls?.length) {
            const toolCalls = choice.message.tool_calls || [];
            this._conversationHistory.push(choice.message);

            for (const tc of toolCalls) {
                if (tc.function.name === 'show_contact_card') {
                    const args = JSON.parse(tc.function.arguments);
                    resultMessages.push({
                        id: Date.now() + Math.random(),
                        role: 'card',
                        cardData: {
                            firstName: args.first_name || null,
                            lastName: args.last_name || null,
                            title: args.title || null,
                            company: args.company || null,
                            email: args.email || null,
                            phone: args.phone || null,
                            account: args.account || null
                        }
                    });

                    this._conversationHistory.push({
                        role: 'tool',
                        tool_call_id: tc.id,
                        content: 'Contact card displayed to user.'
                    });
                }
            }

            const followUp = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'claude-sonnet-4-20250514',
                    messages: [
                        { role: 'system', content: SYSTEM_PROMPT },
                        ...this._conversationHistory
                    ],
                    tools: TOOLS,
                    stream: false
                })
            });

            if (followUp.ok) {
                const followData = await followUp.json();
                const followText = followData.choices?.[0]?.message?.content || '';
                if (followText) {
                    this._conversationHistory.push({ role: 'assistant', content: followText });
                    resultMessages.push({ id: Date.now(), text: followText, role: 'agent' });
                }
            }
        } else {
            const text = choice?.message?.content || 'Sorry, I couldn\'t generate a response.';
            this._conversationHistory.push({ role: 'assistant', content: text });
            resultMessages.push({ id: Date.now(), text, role: 'agent' });
        }

        return resultMessages;
    }

    scrollToBottom() {
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            const scrollEl = this.template.querySelector('.agentforce-chat__scroll');
            if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
        }, 50);
    }

    handleClose() {
        this.dispatchEvent(new CustomEvent('panelclose', {
            bubbles: true,
            composed: true
        }));
    }
}
