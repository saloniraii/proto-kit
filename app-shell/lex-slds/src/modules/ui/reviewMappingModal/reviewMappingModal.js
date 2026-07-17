import LightningModal from 'lightning/modal';

/**
 * Review Mapping modal — opened from the "Review Mapping" link on any
 * row of the Manage Partner Connections table. Lets the user pick a
 * mapping strategy (Shadow Copy or Direct Sync) before proceeding.
 *
 * Once the user clicks Next the modal resolves with
 *   { action: 'next', mode: 'shadow' | 'direct' }
 * which the parent table uses to flip the row from In Process to
 * Completed. Closing via the × dismiss button resolves with
 *   { action: 'close' }
 * and leaves the row's status unchanged.
 *
 * Opened imperatively via:
 *   ReviewMappingModal.open({ size: 'medium' })
 */
export default class ReviewMappingModal extends LightningModal {
    selectedMode = 'shadow';

    get isShadow() {
        return this.selectedMode === 'shadow';
    }

    get isDirect() {
        return this.selectedMode === 'direct';
    }

    get shadowClass() {
        return this.isShadow
            ? 'rmm__card rmm__card_selected'
            : 'rmm__card';
    }

    get directClass() {
        return this.isDirect
            ? 'rmm__card rmm__card_selected'
            : 'rmm__card';
    }

    get shadowCheckClass() {
        return this.isShadow ? 'rmm__check' : 'rmm__check rmm__check_hidden';
    }

    get directCheckClass() {
        return this.isDirect ? 'rmm__check' : 'rmm__check rmm__check_hidden';
    }

    get shadowFlagClass() {
        return this.isShadow ? 'rmm__flag' : 'rmm__flag rmm__flag_hidden';
    }

    get directFlagClass() {
        return this.isDirect ? 'rmm__flag' : 'rmm__flag rmm__flag_hidden';
    }

    handleSelectShadow() {
        this.selectedMode = 'shadow';
    }

    handleSelectDirect() {
        this.selectedMode = 'direct';
    }

    handleNext() {
        this.close({ action: 'next', mode: this.selectedMode });
    }
}
