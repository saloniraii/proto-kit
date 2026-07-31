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

const STEP_START_OPTIONS = [
  { label: 'Immediately', value: 'immediately' },
  { label: '1 Hour', value: '1h' },
  { label: '2 Hours', value: '2h' },
  { label: '4 Hours', value: '4h' },
  { label: 'Delay until Tomorrow', value: 'tomorrow' },
  { label: 'In 3 Days', value: '3d' },
  { label: 'In 1 Week', value: '1w' },
  { label: 'Select a date & time...', value: 'custom' },
  { label: 'Pause Indefinitely', value: 'pause' }
];

export default class CadenceAdjustTimingModal extends LightningModal {
  @api leadName = '';
  @track scope = 'specific';
  @track cadence = 'recover_lost';
  @track stepStart = 'immediately';

  scopeOptions = SCOPE_OPTIONS;
  cadenceOptions = CADENCE_OPTIONS;
  stepStartOptions = STEP_START_OPTIONS;

  get isSpecificScope() {
    return this.scope === 'specific';
  }

  handleScopeChange(event) {
    this.scope = event.detail.value;
  }

  handleCadenceChange(event) {
    this.cadence = event.detail.value;
  }

  handleStartChange(event) {
    this.stepStart = event.detail.value;
  }

  handleCancel() {
    this.close(null);
  }

  handleConfirm() {
    this.close({
      action: 'adjust',
      scope: this.scope,
      cadence: this.cadence,
      stepStart: this.stepStart
    });
  }
}
