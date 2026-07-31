import { api, track } from 'lwc';
import LightningModal from 'lightning/modal';

const SCOPE_OPTIONS = [
  { label: 'All cadences where the target is assigned to me', value: 'my' },
  { label: 'All cadences for this target', value: 'target' },
  { label: 'A specific cadence', value: 'specific' }
];

const CADENCE_OPTIONS = [
  { label: 'Nurture Accounts Through Renewal — Assigned to: OrgFarm EPIC', value: 'nurture' },
  { label: 'Recover a Lost Opportunity — Assigned to: OrgFarm EPIC', value: 'recover_lost' },
  { label: 'Onboard New Customers — Assigned to: OrgFarm EPIC', value: 'onboard' }
];

const DISPOSITION_OPTIONS = [
  { label: '--None--', value: '' },
  { label: 'Success', value: 'success' },
  { label: 'Customer Engaged', value: 'customer_engaged' },
  { label: 'Customer Connected', value: 'customer_connected' },
  { label: 'Contact Later', value: 'contact_later' },
  { label: 'No Response', value: 'no_response' },
  { label: 'Not Interested', value: 'not_interested' },
  { label: 'Disqualified', value: 'disqualified' },
  { label: 'Bad Data', value: 'bad_data' },
  { label: 'Duplicate', value: 'duplicate' },
  { label: 'Opt Out', value: 'opt_out' },
  { label: 'Meeting Requested', value: 'meeting_requested' }
];

export default class CadenceRemoveModal extends LightningModal {
  @api leadName = '';
  @track scope = 'specific';
  @track cadence = 'recover_lost';
  @track disposition = '';

  scopeOptions = SCOPE_OPTIONS;
  cadenceOptions = CADENCE_OPTIONS;
  dispositionOptions = DISPOSITION_OPTIONS;

  get isSpecificScope() {
    return this.scope === 'specific';
  }

  handleScopeChange(event) {
    this.scope = event.detail.value;
  }

  handleCadenceChange(event) {
    this.cadence = event.detail.value;
  }

  handleDispositionChange(event) {
    this.disposition = event.detail.value;
  }

  handleCancel() {
    this.close(null);
  }

  handleConfirm() {
    this.close({
      action: 'remove',
      scope: this.scope,
      cadence: this.cadence,
      disposition: this.disposition
    });
  }
}
