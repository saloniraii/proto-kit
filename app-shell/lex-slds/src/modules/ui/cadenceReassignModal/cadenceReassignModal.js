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

const REASSIGN_OPTIONS = [
  { label: 'Record owner', value: 'record_owner' },
  { label: 'Me', value: 'me' },
  { label: 'Another Sales Engagement user', value: 'other' }
];

export default class CadenceReassignModal extends LightningModal {
  @api leadName = '';
  @track scope = 'specific';
  @track cadence = 'recover_lost';
  @track reassignTo = 'record_owner';

  scopeOptions = SCOPE_OPTIONS;
  cadenceOptions = CADENCE_OPTIONS;
  reassignOptions = REASSIGN_OPTIONS;

  get isSpecificScope() {
    return this.scope === 'specific';
  }

  handleScopeChange(event) {
    this.scope = event.detail.value;
  }

  handleCadenceChange(event) {
    this.cadence = event.detail.value;
  }

  handleReassignChange(event) {
    this.reassignTo = event.detail.value;
  }

  handleCancel() {
    this.close(null);
  }

  handleConfirm() {
    this.close({
      action: 'reassign',
      scope: this.scope,
      cadence: this.cadence,
      reassignTo: this.reassignTo
    });
  }
}
