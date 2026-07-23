import { LightningElement } from 'lwc';

/** Step 4 — Inbound Lead Capturing.
 * Mirrors gc-channels-revised `_lead_capture_body.html`: record-object radio +
 * fields table (Field / Ask Agent to Collect / Default Value) + "How the Agent
 * Asks" radio + OTP toggle w/ warning notification. */
export default class GcStepInboundLead extends LightningElement {
    recordObject = 'leads';
    askMode = 'allAtOnce';
    otpActive = false;

    get recordOptions() {
        return [
            { label: 'Leads',           value: 'leads' },
            { label: 'Contacts',        value: 'contacts' },
            { label: 'Person Accounts', value: 'personAccounts' },
        ];
    }

    get askModeOptions() {
        return [
            { label: 'All at once',   value: 'allAtOnce'   },
            { label: 'One at a time', value: 'oneAtATime' },
        ];
    }

    get askOptions() {
        return [
            { label: 'Yes', value: 'yes' },
            { label: 'No',  value: 'no'  },
        ];
    }

    get defaultOwnerOptions() {
        return [
            { label: 'Lead Record',      value: 'lead' },
            { label: 'Round-robin AE',   value: 'robin' },
            { label: 'Territory owner',  value: 'territory' },
        ];
    }

    get statusOptions() {
        return [
            { label: 'New',        value: 'new' },
            { label: 'Working',    value: 'working' },
            { label: 'Qualified',  value: 'qualified' },
            { label: 'Unqualified', value: 'unqualified' },
        ];
    }

    get rows() {
        return [
            {
                id: 'owner',   label: 'Default Record Owner',
                ask: 'no', askDisabled: true,
                defaultKind: 'combobox', defaultValue: 'lead', defaultOptions: this.defaultOwnerOptions,
            },
            {
                id: 'email',   label: 'Email Address',
                ask: 'yes', askDisabled: true,
                defaultKind: 'none',
            },
            {
                id: 'last',    label: 'Last Name',
                ask: 'yes', askDisabled: true,
                defaultKind: 'none',
            },
            {
                id: 'company', label: 'Company Name',
                ask: 'yes', askDisabled: false,
                defaultKind: 'text',    defaultValue: '',
            },
            {
                id: 'status',  label: 'Status',
                ask: 'no',  askDisabled: false,
                defaultKind: 'combobox', defaultValue: 'new', defaultOptions: this.statusOptions,
            },
        ].map((r) => ({
            ...r,
            isCombo: r.defaultKind === 'combobox',
            isText:  r.defaultKind === 'text',
            isNone:  r.defaultKind === 'none',
        }));
    }

    handleRecordObjectChange(event) { this.recordObject = event.detail.value; }
    handleAskModeChange(event)      { this.askMode = event.detail.value; }
    handleOtpChange(event)          { this.otpActive = event.detail.checked; }
}
