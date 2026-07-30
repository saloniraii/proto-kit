import { LightningElement } from 'lwc';

const OWNER = 'Emily Torres';

// Source badge icons. The upstream app ships bespoke brand SVGs under
// /assets/images/source_icons; this shell has no such assets, so each
// source maps to the closest SLDS icon plus the brand tint.
const SOURCE_ICONS = {
    gong: { iconName: 'utility:call', color: '#8A4BE0' },
    zoominfo: { iconName: 'utility:search', color: '#EA1B15' },
    salesforce: { iconName: 'utility:salesforce1', color: '#0176D3' },
    web: { iconName: 'utility:world', color: '#0B7A4B' },
    report: { iconName: 'standard:report', color: '' }
};

const CIRRUS = {
    name: 'Cirrus',
    employees: '456 Employees',
    industry: 'Software Development',
    location: 'United States',
    initials: 'CR',
    color: '#0B5CAB'
};

const SUMMIT = {
    name: 'Summit Logistics',
    employees: '2,100 Employees',
    industry: 'Logistics',
    location: 'Portland, OR',
    initials: 'SL',
    color: '#A85C00'
};

const NEXUS = {
    name: 'Nexus Dev',
    employees: '156 Employees',
    industry: 'Software Development',
    location: 'Atlanta, GA',
    initials: 'ND',
    color: '#5867E8'
};

const BRIGHTLOOP = {
    name: 'Brightloop AI',
    employees: '380 Employees',
    industry: 'Artificial Intelligence',
    location: 'Austin, TX',
    initials: 'BL',
    color: '#0B827C'
};

const HARBOUR = {
    name: 'Harbour Capital',
    employees: '1,450 Employees',
    industry: 'Financial Services',
    location: 'New York, NY',
    initials: 'HC',
    color: '#3C4043'
};

const GREENBRIDGE = {
    name: 'GreenBridge Logistics',
    employees: '670 Employees',
    industry: 'Supply Chain',
    location: 'Denver, CO',
    initials: 'GB',
    color: '#2E844A'
};

const PROSPECTS = [
    {
        id: 'approval_required-0',
        name: 'Alicia Burton',
        title: 'Vice President, Sales',
        objectType: 'contact',
        email: 'a.burton@cirrus.com',
        phone: '(147) 523-1344',
        company: CIRRUS,
        why:
            'Alicia was previously involved in a Closed - Lost deal on 3 calls and 7 emails. She was interested in sales automation, and said to reach back out in summer 2026.',
        sources: [{ label: 'Gong', icon: 'gong' }]
    },
    {
        id: 'approval_required-1',
        name: 'Marcus Chen',
        title: 'Head of RevOps',
        objectType: 'contact',
        email: 'm.chen@cirrus.com',
        phone: '(415) 892-3341',
        company: CIRRUS,
        why:
            'Marcus joined Cirrus 4 months ago to lead Revenue Operations. Consider multi-threading into him.',
        sources: [{ label: 'ZoomInfo', icon: 'zoominfo' }],
        isNewContact: true
    },
    {
        id: 'approval_required-2',
        name: 'Jennifer Walsh',
        title: 'RevOps Specialist',
        objectType: 'contact',
        email: 'j.walsh@cirrus.com',
        phone: '(312) 445-6789',
        company: CIRRUS,
        why:
            'Jennifer is an individual contributor in revenue operations and may be responsible for implementation. She could be a champion.',
        sources: [{ label: 'Salesforce', icon: 'salesforce' }]
    },
    {
        id: 'approval_required-3',
        name: 'Robert Hayes',
        title: 'Chief Revenue Officer',
        objectType: 'lead',
        email: 'rhayes@summit.com',
        phone: '(503) 221-9900',
        company: SUMMIT,
        why:
            'Summit Logistics mentioned investing in AI in their latest fundraise announcement. Robert may be involved in sales automation initiatives.',
        sources: [{ label: 'TechCrunch', icon: 'web' }],
        isNewContact: true,
        isNewAccount: true
    },
    {
        id: 'approval_required-4',
        name: 'Nina Patel',
        title: 'GTM Ops Lead',
        objectType: 'contact',
        email: 'npatel@summit.com',
        phone: '(650) 778-2234',
        company: SUMMIT,
        why:
            'Nina responded to our outreach. Team is currently using spreadsheets; ready to evaluate platforms.',
        sources: [{ label: 'ZoomInfo', icon: 'zoominfo' }],
        isNewContact: true,
        isNewAccount: true
    },
    {
        id: 'approval_required-5',
        name: 'James Okonkwo',
        title: 'Head of Sales Ops',
        objectType: 'lead',
        email: 'j.okonkwo@nexus.dev',
        phone: '(404) 555-0123',
        company: NEXUS,
        why:
            'James mentioned scalability pain points in recent conference talk. Inbound lead from website.',
        sources: [{ label: 'Report', icon: 'report' }]
    },
    {
        id: 'approval_required-6',
        name: 'Laura Mitchell',
        title: 'Marketing Director',
        objectType: 'contact',
        email: 'lmitchell@nexus.dev',
        phone: '(617) 334-5567',
        company: { ...NEXUS, location: 'Boston, MA' },
        why:
            'Laura is building a new demand gen team and needs a unified marketing and sales platform.',
        sources: [{ label: 'Salesforce', icon: 'salesforce' }]
    },
    {
        id: 'approval_required-7',
        name: 'Sofia Ramirez',
        title: 'VP of Customer Success',
        objectType: 'contact',
        email: 's.ramirez@brightloop.ai',
        phone: '(737) 601-4482',
        company: BRIGHTLOOP,
        why:
            'Sofia oversees a 40-person CS team and is actively evaluating platforms to reduce churn and automate renewal workflows. Responded positively to a LinkedIn message last month.',
        sources: [{ label: 'ZoomInfo', icon: 'zoominfo' }]
    },
    {
        id: 'approval_required-8',
        name: 'Tyler Nguyen',
        title: 'Director of Revenue Operations',
        objectType: 'lead',
        email: 't.nguyen@brightloop.ai',
        phone: '(737) 601-5890',
        company: BRIGHTLOOP,
        why:
            'Tyler is building out the RevOps function from scratch and needs a unified CRM and pipeline visibility tool. Attended our RevOps Summit webinar in December.',
        sources: [{ label: 'Report', icon: 'report' }]
    },
    {
        id: 'approval_required-9',
        name: 'Patrick Osei',
        title: 'Chief Revenue Officer',
        objectType: 'contact',
        email: 'p.osei@harbourcapital.com',
        phone: '(212) 944-3310',
        company: HARBOUR,
        why:
            "Patrick is spearheading an operational efficiency drive across Harbour Capital's 12 regional offices. Requested a custom demo after seeing our case study on financial services clients.",
        sources: [{ label: 'Salesforce', icon: 'salesforce' }]
    },
    {
        id: 'approval_required-10',
        name: 'Diana Kovacs',
        title: 'VP of Technology',
        objectType: 'lead',
        email: 'd.kovacs@harbourcapital.com',
        phone: '(212) 944-7721',
        company: HARBOUR,
        why:
            'Diana is leading a platform consolidation project to replace three legacy tools. Evaluated two competitors and shortlisted us in Q1.',
        sources: [{ label: 'ZoomInfo', icon: 'zoominfo' }]
    },
    {
        id: 'approval_required-11',
        name: 'Nathaniel Brooks',
        title: 'Head of Sales Operations',
        objectType: 'contact',
        email: 'n.brooks@greenbridge.co',
        phone: '(303) 812-6641',
        company: GREENBRIDGE,
        why:
            'Nathaniel flagged data silos between their WMS and CRM as a top priority for 2026. Inbound inquiry through our website contact form.',
        sources: [{ label: 'Report', icon: 'report' }]
    }
];

const COLUMNS = [
    { key: 'prospect', label: 'Prospect' },
    { key: 'company', label: 'Company' },
    { key: 'why', label: 'Why This Prospect?' },
    { key: 'source', label: 'Source' },
    { key: 'owner', label: 'Owner' },
    { key: 'feedback', label: 'Leave feedback' }
];

function iconStyleFor(color) {
    if (!color) return '';
    return `--slds-c-icon-color-foreground:${color};--sds-c-icon-color-foreground:${color};`;
}

export default class ProspectApprovalTable extends LightningElement {
    _selectedIds = new Set();
    _feedback = {};
    _feedbackOpenId = null;
    _feedbackDraft = '';
    _sortKey = null;
    _sortAsc = true;
    _seedDraft = false;

    get rows() {
        const sorted = this._sorted();
        return sorted.map((record, index) => {
            const position = index + 1;
            const feedback = this._feedback[record.id] || '';
            return {
                ...record,
                position,
                selected: this._selectedIds.has(record.id),
                checkboxId: `checkbox-approval-list-${position}`,
                checkboxLabelId: `check-button-label-approval-list-${position}`,
                selectLabel: `Select item ${position}`,
                feedbackId: `feedback-approval-list-${position}`,
                feedback,
                feedbackOpen: this._feedbackOpenId === record.id,
                iconName:
                    record.objectType === 'lead'
                        ? 'standard:lead'
                        : 'standard:contact',
                emailHref: `mailto:${record.email}`,
                phoneHref: `tel:${record.phone}`,
                companyAvatarStyle: `background-color:${record.company.color};`,
                badges: this._badgesFor(record)
            };
        });
    }

    get columns() {
        return COLUMNS.map((col) => {
            const active = this._sortKey === col.key;
            return {
                ...col,
                ariaSort: active
                    ? this._sortAsc
                        ? 'ascending'
                        : 'descending'
                    : 'none',
                sortIcon:
                    active && !this._sortAsc
                        ? 'utility:arrowup'
                        : 'utility:arrowdown'
            };
        });
    }

    get allSelected() {
        return this._selectedIds.size === PROSPECTS.length;
    }

    get countLabel() {
        const total = PROSPECTS.length;
        const selected = this._selectedIds.size;
        if (!selected) return `${total} items`;
        return `${total} items, ${selected} selected`;
    }

    // `value` is not a valid textarea attribute in a template, so the
    // draft is seeded imperatively when the popover opens.
    renderedCallback() {
        if (!this._seedDraft) return;
        this._seedDraft = false;
        const textarea = this.template.querySelector('.pat-feedback-textarea');
        if (!textarea) return;
        textarea.value = this._feedbackDraft;
        textarea.focus();
    }

    _badgesFor(record) {
        const badges = (record.sources || []).map((source) => {
            const meta = SOURCE_ICONS[source.icon] || {};
            return {
                key: `${record.id}-${source.label}`,
                label: source.label,
                iconName: meta.iconName || 'utility:info',
                iconStyle: iconStyleFor(meta.color)
            };
        });
        if (record.isNewContact) {
            badges.push({
                key: `${record.id}-new-contact`,
                label: 'New Contact',
                iconName: 'standard:contact',
                iconStyle: ''
            });
        }
        if (record.isNewAccount) {
            badges.push({
                key: `${record.id}-new-account`,
                label: 'New Account',
                iconName: 'standard:account',
                iconStyle: ''
            });
        }
        return badges;
    }

    _sortValue(record, key) {
        switch (key) {
            case 'prospect':
                return record.name;
            case 'company':
                return record.company.name;
            case 'why':
                return record.why;
            case 'source':
                return record.sources?.[0]?.label || '';
            case 'owner':
                return OWNER;
            case 'feedback':
                return this._feedback[record.id] || '';
            default:
                return '';
        }
    }

    _sorted() {
        const records = PROSPECTS.map((record) => ({ ...record, owner: OWNER }));
        if (!this._sortKey) return records;
        const dir = this._sortAsc ? 1 : -1;
        return records.sort((a, b) => {
            const av = this._sortValue(a, this._sortKey);
            const bv = this._sortValue(b, this._sortKey);
            return av.localeCompare(bv) * dir;
        });
    }

    handleSort(event) {
        event.preventDefault();
        const key = event.currentTarget?.dataset?.key;
        if (!key) return;
        if (this._sortKey === key) {
            this._sortAsc = !this._sortAsc;
        } else {
            this._sortKey = key;
            this._sortAsc = true;
        }
    }

    handleSelectAll(event) {
        const checked = event.target.checked;
        this._selectedIds = checked
            ? new Set(PROSPECTS.map((record) => record.id))
            : new Set();
    }

    handleRowSelect(event) {
        const id = event.target?.dataset?.id;
        if (!id) return;
        const next = new Set(this._selectedIds);
        if (event.target.checked) {
            next.add(id);
        } else {
            next.delete(id);
        }
        this._selectedIds = next;
    }

    handleFeedbackEdit(event) {
        const id = event.currentTarget?.dataset?.id;
        if (!id) return;
        this._feedbackOpenId = this._feedbackOpenId === id ? null : id;
        this._feedbackDraft = this._feedback[id] || '';
        this._seedDraft = this._feedbackOpenId !== null;
    }

    handleFeedbackInput(event) {
        this._feedbackDraft = event.target.value;
    }

    handleFeedbackCancel() {
        this._feedbackOpenId = null;
        this._feedbackDraft = '';
    }

    handleFeedbackSubmit() {
        const id = this._feedbackOpenId;
        if (!id) return;
        this._feedback = { ...this._feedback, [id]: this._feedbackDraft.trim() };
        this._feedbackOpenId = null;
        this._feedbackDraft = '';
    }
}
