import { LightningElement } from 'lwc';

/**
 * Agentforce Coworker landing page — the "Ask" experience.
 *
 * Displays a personalised greeting, a large prompt input, and three action-pill
 * dropdowns (Find, Catch Up, Plan) with suggested prompts.
 */
export default class Coworker extends LightningElement {
    isFindOpen = false;
    isCatchUpOpen = false;
    isPlanOpen = false;

    /** User first name — pulled from the mock profile in localStorage or defaults. */
    get firstName() {
        try {
            const profile = JSON.parse(localStorage.getItem('proto-kit-user-profile') || '{}');
            return profile.firstName || 'there';
        } catch {
            return 'there';
        }
    }

    get placeholderText() {
        return 'Try "What do I need to know about Acme Corp. before tomorrow\'s meeting?"';
    }

    // ─── Find dropdown items ───────────────────────────────────────────
    get findItems() {
        return [
            { id: 'find-1', label: 'Show me my open opportunities' },
            { id: 'find-2', label: 'Find all high-priority cases assigned to me' },
            { id: 'find-3', label: 'Show me contacts for my top account' },
            { id: 'find-4', label: 'Which cases should I follow up on?' },
            { id: 'find-5', label: 'What campaigns are running?' },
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
            { id: 'catchup-1', label: 'Summarize my most recent case' },
            { id: 'catchup-2', label: 'Catch me up on my key accounts' },
            { id: 'catchup-3', label: 'Summarize changes in my pipeline this month' },
            { id: 'catchup-4', label: 'Show me trending support topics this month' },
            { id: 'catchup-5', label: 'What are my overdue tasks from last week?' },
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
            { id: 'plan-1', label: 'Plan my work for today' },
            { id: 'plan-2', label: 'Which of my deals are at risk?' },
            { id: 'plan-3', label: 'Which cases are at risk of missing SLA?' },
            { id: 'plan-4', label: 'Help me prepare for my next meeting' },
            { id: 'plan-5', label: 'Do I have enough pipeline to hit my quota this quarter?' },
        ].map((item, idx) => ({
            ...item,
            itemClass: idx === 0
                ? 'coworker__dropdown-item coworker__dropdown-item_first'
                : 'coworker__dropdown-item',
        }));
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

    /** When a suggested prompt is clicked, populate the textarea. */
    handlePromptClick(event) {
        const id = event.currentTarget.dataset.id;
        const allItems = [...this.findItems, ...this.catchUpItems, ...this.planItems];
        const selected = allItems.find((i) => i.id === id);
        if (selected) {
            const textarea = this.template.querySelector('.coworker__textarea');
            if (textarea) {
                textarea.value = selected.label;
                textarea.focus();
            }
        }
        this._closeAll();
    }

    handleKeydown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.handleSubmit();
        }
    }

    handleSubmit() {
        // Prototype: no-op for now. Future: dispatch event with prompt text.
        const textarea = this.template.querySelector('.coworker__textarea');
        if (textarea?.value?.trim()) {
            // eslint-disable-next-line no-console
            console.info('[coworker] prompt submitted:', textarea.value.trim());
        }
    }

    handleFeedbackClick(event) {
        event.preventDefault();
        // eslint-disable-next-line no-console
        console.info('[coworker] feedback link clicked');
    }

    connectedCallback() {
        this._handleDocClickBound = this._handleDocClick.bind(this);
        document.addEventListener('click', this._handleDocClickBound);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this._handleDocClickBound);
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
}
