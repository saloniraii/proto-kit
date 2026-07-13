import { LightningElement, track } from 'lwc';
import Toast from 'lightning/toast';
import { navigate } from '../../../router';

const OPTIONS = [
    {
        id: 'shadow',
        title: 'Shadow Copy',
        description:
            'Create mappings that store partner data in Salesforce shadow objects before syncing it to CRM records.',
        benefits: [
            'Stores partner data in Salesforce shadow objects',
            'Preserves an intermediate copy before CRM updates',
            'Recommended for controlled and staged synchronization',
        ],
        iconName: 'utility:layers',
    },
    {
        id: 'direct',
        title: 'Direct Sync',
        description:
            'Create mappings that sync partner data directly to Salesforce CRM objects using configured field mappings.',
        benefits: [
            'Syncs partner data directly to CRM objects',
            'Supports faster data synchronization',
            'Recommended for trusted partner integrations',
        ],
        iconName: 'utility:sync',
    },
];

export default class PartnerConnect extends LightningElement {
    @track selectedId;

    get optionsView() {
        return OPTIONS.map((opt) => ({
            ...opt,
            isSelected: this.selectedId === opt.id,
            cardClass:
                this.selectedId === opt.id
                    ? 'pc-option pc-option_selected'
                    : 'pc-option',
            radioClass:
                this.selectedId === opt.id
                    ? 'pc-option__radio pc-option__radio_selected'
                    : 'pc-option__radio',
        }));
    }

    get continueDisabled() {
        return !this.selectedId;
    }

    handleSelect(event) {
        this.selectedId = event.currentTarget.dataset.id;
    }

    handleContinue() {
        const label =
            OPTIONS.find((o) => o.id === this.selectedId)?.title ?? 'Option';
        Toast.show(
            {
                label: `${label} mapping selected`,
                message: 'Returning to Partner Connect setup.',
                variant: 'success',
            },
            this
        );
        navigate('/partner-connect');
    }

    handleCancel() {
        navigate('/partner-connect');
    }

    handleBack(event) {
        event.preventDefault();
        navigate('/partner-connect');
    }
}
