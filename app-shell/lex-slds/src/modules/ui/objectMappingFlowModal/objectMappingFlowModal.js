import { api } from 'lwc';
import LightningModal from 'lightning/modal';
import ConfigureRecordPagesModal from 'ui/configureRecordPagesModal';

/**
 * Object & Field Mapping flow — the multi-step wizard opened after the
 * Review Mapping modal. Same modal handles both mapping modes:
 *
 *   Shadow Copy → 4 steps:  Map → Loading → View Mapping → Sync Sample
 *   Direct Sync → 3 steps:  Map → Loading → View Mapping
 *
 * The parent passes `mode: 'shadow' | 'direct'` when opening. Steps are
 * advanced by the footer CTA. On the terminal step's CTA the modal
 * resolves with `{ action: 'complete' }` which lets the parent flip the
 * connection row from In Process → Completed.
 */
export default class ObjectMappingFlowModal extends LightningModal {
    @api mode = 'shadow';
    @api startStep = 1;

    step = 1;

    connectedCallback() {
        this.step = this.startStep || 1;
    }

    get totalSteps() {
        return this.mode === 'shadow' ? 3 : 3;
    }

    get isStep1() { return this.step === 1; }
    get isStep2() { return this.step === 2; }
    get isStep3() { return this.step === 3; }
    get isStep4() { return this.step === 4; }

    get isTerminal() {
        return this.step >= this.totalSteps;
    }

    get ctaLabel() {
        if (this.step === 1) return 'Next';
        if (this.step === 3 && this.mode === 'direct') return 'Done';
        if (this.step === 3 && this.mode === 'shadow') return 'Next';
        return 'Next';
    }

    get modalLabel() {
        return 'Object and Field Mapping';
    }

    get modeLabel() {
        return this.mode === 'shadow' ? 'Shadow Copy' : 'Direct Sync';
    }

    get modeIcon() {
        return this.mode === 'shadow' ? 'utility:page' : 'utility:relate';
    }

    get modeChipClass() {
        return this.mode === 'shadow'
            ? 'omf__mode-chip omf__mode-chip_shadow'
            : 'omf__mode-chip omf__mode-chip_direct';
    }

    handleObjectSelect(event) {
        const key = event.currentTarget?.dataset?.key;
        if (!key) return;
        this._selectedObject = key;
    }

    handleCta() {
        if (this.step === 1) {
            this.step = 2;
            // Simulate loading — advance to step 3 after a short pause.
            setTimeout(() => {
                if (this.step === 2) this.step = 3;
            }, 1500);
            return;
        }
        if (this.step === 2) {
            this.step = 3;
            return;
        }
        if (this.step === 3) {
            if (this.mode === 'shadow') {
                this.close({ action: 'openConfigure' });
                return;
            }
            this.close({ action: 'complete' });
        }
    }
}
