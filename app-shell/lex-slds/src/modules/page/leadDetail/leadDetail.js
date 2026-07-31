import { LightningElement } from 'lwc';
import Toast from 'lightning/toast';
import { getCurrentRoute, navigate } from '../../../router';
import { getLeadById } from 'data/leads';
import PartnerAccountSelectModal from 'ui/partnerAccountSelectModal';

const PATH_STAGES = ['New', 'Contacted', 'Nurturing', 'Unqualified', 'Converted'];

const MENU_ITEMS = [
    { value: 'new-note', label: 'New Note' },
    { value: 'delete', label: 'Delete' },
    { value: 'change-owner', label: 'Change Owner' },
    { value: 'clone', label: 'Clone' },
    { value: 'sharing', label: 'Sharing' },
    { value: 'sharing-hierarchy', label: 'Sharing Hierarchy' },
    { value: 'check-new-data', label: 'Check for New Data' },
    { value: 'printable-view', label: 'Printable View' },
    { value: 'add-actionable-list', label: 'Add to an Actionable List' },
    { value: 'edit-labels', label: 'Edit Labels' },
    { value: 'export-crm', label: 'Push to My Partner CRM' },
];

const DETAILS_SECTIONS = [
    {
        key: 'lead-info',
        label: 'Lead Information',
        fields: [
            { key: 'name', label: 'Name', fieldName: 'name' },
            { key: 'title', label: 'Title', fieldName: 'title' },
            { key: 'company', label: 'Company', fieldName: 'company' },
            { key: 'industry', label: 'Industry', fieldName: 'industry' },
            { key: 'email', label: 'Email', fieldName: 'email' },
            { key: 'phone', label: 'Phone', fieldName: 'phone' },
        ],
    },
    {
        key: 'qualification',
        label: 'Qualification',
        fields: [
            { key: 'status', label: 'Status', fieldName: 'status' },
            { key: 'rating', label: 'Rating', fieldName: 'rating' },
            { key: 'leadSource', label: 'Lead Source', fieldName: 'leadSource' },
        ],
    },
    {
        key: 'system',
        label: 'System Information',
        fields: [
            { key: 'owner', label: 'Owner', fieldName: 'owner' },
            { key: 'createdDate', label: 'Created', fieldName: 'createdDate' },
        ],
    },
];

export default class LeadDetail extends LightningElement {
    lead = null;

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) this.lead = getLeadById(id);
    }

    get hasLead() {
        return this.lead !== null;
    }

    get headerFields() {
        if (!this.lead) return [];
        return [
            { label: 'Title', value: this.lead.title, type: 'text' },
            { label: 'Company', value: this.lead.company, type: 'text' },
            { label: 'Phone', value: this.lead.phone, type: 'phone' },
            { label: 'Email', value: this.lead.email, type: 'email' },
        ];
    }

    get pathStages() {
        const status = this.lead?.status ?? 'New';
        const activeIdx = PATH_STAGES.indexOf(status);
        return PATH_STAGES.map((label, i) => {
            const isCurrent = i === activeIdx;
            const isComplete = activeIdx > -1 && i < activeIdx;
            let stageClass = 'slds-path__item';
            if (isCurrent) stageClass += ' slds-is-current slds-is-active';
            else if (isComplete) stageClass += ' slds-is-complete';
            else stageClass += ' slds-is-incomplete';
            return {
                key: `stage-${i}`,
                label,
                stageClass,
                ariaSelected: isCurrent ? 'true' : 'false',
                tabindex: isCurrent ? '0' : '-1',
                showCheck: isComplete,
            };
        });
    }

    get menuItems() {
        return MENU_ITEMS;
    }

    get detailsSections() {
        if (!this.lead) return [];
        return DETAILS_SECTIONS.map((section) => ({
            ...section,
            fields: section.fields.map((f) => ({
                ...f,
                value: this.lead[f.fieldName] ?? '',
            })),
        }));
    }

    async handleMenuSelect(event) {
        const value = event.detail?.value;
        if (value === 'export-crm') {
            const result = await PartnerAccountSelectModal.open({ size: 'small', label: 'Select Partner Accounts' });
            if (result?.action === 'save') {
                Toast.show({
                    label: '1 lead was already enabled for sync',
                    variant: 'success',
                    mode: 'dismissible',
                });
            }
        }
    }

    handleNavigateBack() {
        navigate('/leads');
    }
}
