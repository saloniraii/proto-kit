import { api, track } from 'lwc';
import LightningModal from 'lightning/modal';
import { getAllAccounts } from 'data/accounts';
import { getAllOpportunities } from 'data/opportunities';
import { getAllContacts } from 'data/contacts';
import { getAllLeads } from 'data/leads';

/**
 * "Call Related To" record picker, built on lightning/modal.
 *
 * Opened imperatively from the Call Library page when the user acts on a
 * mapping-status popover CTA:
 *   const result = await MappingModal.open({
 *     size: 'small', label: 'Call Related To',
 *     mode: 'map' | 'change',        // map = no record yet; change = re-map
 *     currentRelatedTo: 'Acme Q3…'   // existing match label, for 'change' prefill
 *   });
 * Resolves to { relatedTo: { label, url }, name } on Relate, or undefined if
 * dismissed.
 *
 * Mirrors the Salesforce Activity relate model the Figma design encodes, each
 * field a grouped entity lookup (ui-entity-lookup):
 *   Related To → the business record (Account / Opportunity)
 *   Name       → the person (Contact / Lead)
 */
const RELATED_TO_TYPES = [
    { value: 'account', label: 'Accounts', iconName: 'standard:account' },
    { value: 'opportunity', label: 'Opportunities', iconName: 'standard:opportunity' }
];

const NAME_TYPES = [
    { value: 'contact', label: 'Contacts', iconName: 'standard:contact' },
    { value: 'lead', label: 'Leads', iconName: 'standard:lead' }
];

export default class MappingModal extends LightningModal {
    @api mode = 'map';
    @api currentRelatedTo;

    @track relatedToSelection = null;
    @track nameSelection = null;

    relatedToTypes = RELATED_TO_TYPES;
    nameTypes = NAME_TYPES;

    connectedCallback() {
        // 'change' mode carries an existing (low-confidence) match label. It's a
        // free label, not a record id, so seed the Related To lookup with a
        // synthetic selection so it opens in its selected/pill state.
        if (this.mode === 'change' && this.currentRelatedTo) {
            this.relatedToSelection = {
                id: 'current',
                name: this.currentRelatedTo,
                iconName: 'standard:opportunity',
                objectType: 'opportunity'
            };
        }
    }

    get relatedToSelected() {
        return this.relatedToSelection;
    }

    get relatedToRecords() {
        const accounts = getAllAccounts().map((a) => ({
            id: `acct-${a.id}`,
            name: a.name,
            meta: 'Account',
            objectType: 'account',
            iconName: 'standard:account'
        }));
        const opportunities = getAllOpportunities().map((o) => ({
            id: `opp-${o.id}`,
            name: o.name,
            meta: 'Opportunity',
            objectType: 'opportunity',
            iconName: 'standard:opportunity'
        }));
        return [...accounts, ...opportunities];
    }

    get nameRecords() {
        const contacts = getAllContacts().map((c) => ({
            id: `ct-${c.id}`,
            name: c.name,
            meta: c.company ? `Contact • ${c.company}` : 'Contact',
            objectType: 'contact',
            iconName: 'standard:contact'
        }));
        const leads = getAllLeads().map((l) => ({
            id: `lead-${l.id}`,
            name: l.name,
            meta: l.company ? `Lead • ${l.company}` : 'Lead',
            objectType: 'lead',
            iconName: 'standard:lead'
        }));
        return [...contacts, ...leads];
    }

    get isRelateDisabled() {
        return !this.relatedToSelection;
    }

    handleRelatedToSelect(event) {
        this.relatedToSelection = event.detail;
    }

    handleRelatedToClear() {
        this.relatedToSelection = null;
    }

    handleNameSelect(event) {
        this.nameSelection = event.detail;
    }

    handleNameClear() {
        this.nameSelection = null;
    }

    handleCancel() {
        this.close();
    }

    handleRelate() {
        if (!this.relatedToSelection) return;
        this.close({
            relatedTo: { label: this.relatedToSelection.name, url: '#' },
            name: this.nameSelection ? this.nameSelection.name : ''
        });
    }
}
