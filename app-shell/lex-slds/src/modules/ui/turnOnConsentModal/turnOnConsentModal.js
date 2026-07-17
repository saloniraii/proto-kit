import { api } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * Turn On Consent modal — shown when the user clicks the "Turn on"
 * button on a feature section (currently wired for Calendar Sync for
 * Partner via the shared Einstein Activity Capture consent copy).
 *
 * Resolves with `{ action: 'turn-on' }` when the user checks the
 * authorization box and clicks Turn On, or `{ action: 'previous' }`
 * / `{ action: 'close' }` on dismissal.
 */
export default class TurnOnConsentModal extends LightningModal {
    @api featureName = 'Einstein Activity Capture';

    _checked = false;

    get modalTitle() {
        return `Turn on ${this.featureName}?`;
    }

    get isChecked() {
        return this._checked;
    }

    get turnOnDisabled() {
        return !this._checked;
    }

    get turnOnBtnClass() {
        return this._checked
            ? 'toc__cta toc__cta_enabled'
            : 'toc__cta toc__cta_disabled';
    }

    get checkboxClass() {
        return this._checked
            ? 'toc__check toc__check_on'
            : 'toc__check';
    }

    handleToggleCheck() {
        this._checked = !this._checked;
    }

    handleTurnOn() {
        if (!this._checked) return;
        this.close({ action: 'turn-on' });
    }

    handleClose() {
        this.close({ action: 'close' });
    }
}
