import { LightningElement, track } from 'lwc';

// Mock lead data with sequences
const MOCK_LEADS = [
    {
        id: 'lead-1',
        name: 'Ava Bennett',
        title: 'Financial Director',
        company: 'Cirrus Tech',
        score: 95,
        status: 'hot',
        sequenceName: 'Competitor-Aware Sequence',
        sequenceStep: 2,
        sequenceTotalSteps: 4,
        dueIn: '2 hours',
        channel: 'email',
        whyNow: 'Competitor mentioned on Q3 earnings call + opened 3 prior emails',
        lastContact: '5 days ago - 18 min call',
        nextAction: 'Send follow-up email with case study'
    },
    {
        id: 'lead-2',
        name: 'Marcus Chen',
        title: 'VP Sales Operations',
        company: 'AeroGrid',
        score: 88,
        status: 'warm',
        sequenceName: 'Product Demo Follow-up',
        sequenceStep: 3,
        sequenceTotalSteps: 5,
        dueIn: '4 hours',
        channel: 'call',
        whyNow: 'Attended demo last week, budget confirmed for Q4',
        lastContact: '1 week ago - Demo attended',
        nextAction: 'Schedule technical deep-dive call'
    },
    {
        id: 'lead-3',
        name: 'Sofia Rodriguez',
        title: 'Chief Technology Officer',
        company: 'DataFlow Inc',
        score: 82,
        status: 'warm',
        sequenceName: 'Executive Outreach',
        sequenceStep: 1,
        sequenceTotalSteps: 3,
        dueIn: '6 hours',
        channel: 'linkedin',
        whyNow: 'Recently promoted, team expanding rapidly',
        lastContact: 'Never contacted',
        nextAction: 'Send LinkedIn connection request with personalized note'
    },
    {
        id: 'lead-4',
        name: 'James Wilson',
        title: 'Director of Finance',
        company: 'Summit Solutions',
        score: 75,
        status: 'neutral',
        sequenceName: 'Budget Season Outreach',
        sequenceStep: 2,
        sequenceTotalSteps: 4,
        dueIn: 'Tomorrow',
        channel: 'email',
        whyNow: 'Budget planning season, opened pricing email',
        lastContact: '2 weeks ago - Email opened',
        nextAction: 'Send ROI calculator and schedule brief call'
    }
];

export default class SimpleWorkMode extends LightningElement {
    @track leads = MOCK_LEADS;
    @track selectedLead = null;
    @track filter = 'all';
    @track completedCount = 0;

    connectedCallback() {
        // Auto-select first lead
        this.selectedLead = this.leads[0];
    }

    get filteredLeads() {
        let filtered = this.leads;
        if (this.filter !== 'all') {
            filtered = this.leads.filter(lead => {
                if (this.filter === 'hot') return lead.status === 'hot';
                if (this.filter === 'warm') return lead.status === 'warm';
                if (this.filter === 'due-soon') return lead.dueIn.includes('hour');
                return true;
            });
        }

        // Add computed properties for template
        return filtered.map(lead => ({
            ...lead,
            cardClass: lead.id === this.selectedLead?.id ? 'lead-card selected' : 'lead-card',
            statusBadgeClass: `status-badge status-${lead.status}`,
            channelIcon: this.getChannelIcon(lead.channel),
            step2Class: lead.sequenceStep >= 2 ? 'sequence-step current' : 'sequence-step',
            line2Class: lead.sequenceStep > 2 ? 'sequence-line completed' : 'sequence-line',
            step3Class: lead.sequenceStep >= 3 ? 'sequence-step current' : 'sequence-step',
            line3Class: lead.sequenceStep > 3 ? 'sequence-line completed' : 'sequence-line',
        }));
    }

    getChannelIcon(channel) {
        const channelMap = {
            'email': 'utility:email',
            'call': 'utility:call',
            'linkedin': 'utility:socialshare',
            'sms': 'utility:sms'
        };
        return channelMap[channel] || 'utility:email';
    }

    get hotCount() {
        return this.leads.filter(l => l.status === 'hot').length;
    }

    get warmCount() {
        return this.leads.filter(l => l.status === 'warm').length;
    }

    get dueSoonCount() {
        return this.leads.filter(l => l.dueIn.includes('hour')).length;
    }

    get progressPercent() {
        const total = this.leads.length + this.completedCount;
        return Math.round((this.completedCount / total) * 100);
    }

    get progressStyle() {
        return `width: ${this.progressPercent}%`;
    }

    get allFilterClass() {
        return this.filter === 'all' ? 'filter-btn active' : 'filter-btn';
    }

    get hotFilterClass() {
        return this.filter === 'hot' ? 'filter-btn active' : 'filter-btn';
    }

    get warmFilterClass() {
        return this.filter === 'warm' ? 'filter-btn active' : 'filter-btn';
    }

    get dueSoonFilterClass() {
        return this.filter === 'due-soon' ? 'filter-btn active' : 'filter-btn';
    }

    get selectedLeadStatusClass() {
        if (!this.selectedLead) return '';
        return `status-badge status-${this.selectedLead.status}`;
    }

    get selectedLeadChannelIcon() {
        if (!this.selectedLead) return 'utility:email';
        const channelMap = {
            'email': 'utility:email',
            'call': 'utility:call',
            'linkedin': 'utility:socialshare',
            'sms': 'utility:sms'
        };
        return channelMap[this.selectedLead.channel] || 'utility:email';
    }

    handleFilterChange(event) {
        this.filter = event.target.dataset.filter;
    }

    handleLeadSelect(event) {
        const leadId = event.currentTarget.dataset.id;
        this.selectedLead = this.leads.find(l => l.id === leadId);
    }

    handleComplete() {
        if (!this.selectedLead) return;

        // Remove completed lead and select next
        const currentIndex = this.leads.findIndex(l => l.id === this.selectedLead.id);
        this.leads = this.leads.filter(l => l.id !== this.selectedLead.id);
        this.completedCount++;

        // Select next lead or first if at end
        if (this.leads.length > 0) {
            const nextIndex = currentIndex < this.leads.length ? currentIndex : 0;
            this.selectedLead = this.leads[nextIndex];
        } else {
            this.selectedLead = null;
        }
    }

    handleSkip() {
        if (!this.selectedLead || this.leads.length <= 1) return;

        // Move to next lead
        const currentIndex = this.leads.findIndex(l => l.id === this.selectedLead.id);
        const nextIndex = (currentIndex + 1) % this.leads.length;
        this.selectedLead = this.leads[nextIndex];
    }
}
