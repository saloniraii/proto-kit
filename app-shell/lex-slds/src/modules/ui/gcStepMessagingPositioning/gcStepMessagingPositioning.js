import { LightningElement } from 'lwc';

/** Step 1 — Messaging & Positioning. Company knowledge + custom rules.
 * Mirrors gc-channels-revised `_messaging_positioning_body.html`. */

const MAX_RULES = 20;

export default class GcStepMessagingPositioning extends LightningElement {
    companyName = 'Cyberdyne Systems';
    companyDescription = 'A next-generation AI infrastructure company delivering agentic experiences for enterprise sales teams.';
    valueProposition = 'We help sellers act on high-intent signals in real time — pipeline created without pipeline meetings.';
    keyAchievements = '• 12,000+ enterprise seats live within 6 months of launch\n• 84% of AEs report an increase in booked meetings after switch-on\n• Featured in Gartner Magic Quadrant for Sales Engagement (2026)';

    rules = [
        { id: 'r1', recordObject: 'leads', channel: 'Web chat', instructions: '' },
    ];

    get companyDescCounter() {
        return `${(this.companyDescription || '').length}/500`;
    }

    get rulesUsedBadge() {
        return `${this.rules.length} / ${MAX_RULES} rules used`;
    }

    get canAddRule() { return this.rules.length < MAX_RULES; }
    get canAddRuleDisabled() { return !this.canAddRule; }

    get recordObjectOptions() {
        return [
            { label: 'Leads',           value: 'leads' },
            { label: 'Contacts',        value: 'contacts' },
            { label: 'Person Accounts', value: 'personAccounts' },
        ];
    }

    get takeActionWhenOptions() {
        return [
            { label: 'A lead qualifies',      value: 'qualified' },
            { label: 'A meeting is booked',   value: 'booked' },
            { label: 'A visitor asks pricing', value: 'pricing' },
        ];
    }

    handleField(event) {
        const key = event.target.dataset.field;
        if (key) this[key] = event.detail.value;
    }

    handleRuleField(event) {
        const id = event.target.dataset.ruleId;
        const key = event.target.dataset.field;
        if (!id || !key) return;
        this.rules = this.rules.map((r) =>
            r.id === id ? { ...r, [key]: event.detail.value } : r
        );
    }

    handleAddRule() {
        if (!this.canAddRule) return;
        const nextId = 'r' + (this.rules.length + 1);
        this.rules = [
            ...this.rules,
            { id: nextId, recordObject: 'leads', channel: 'Web chat', instructions: '' },
        ];
    }

    handleRemoveRule(event) {
        const id = event.target.dataset.ruleId || event.currentTarget.dataset.ruleId;
        if (!id) return;
        this.rules = this.rules.filter((r) => r.id !== id);
    }

    get displayRules() {
        return this.rules.map((r, i) => ({ ...r, index: i + 1, headerLabel: `Rule ${i + 1}` }));
    }
}
