import { api } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * Page-settings modal for the Builder. Extends LightningModal (per the
 * `demoModal` reference) and is opened imperatively:
 *
 *   const result = await BuilderSettingsModal.open({
 *       size: 'small', label: 'Page Settings', pageName
 *   });
 *
 * Resolves to the edited name on Save, or `undefined` on Cancel/dismiss. The
 * seed value is copied into local `_value` on connect so the caller's
 * `pageName` is never mutated in place.
 */
export default class BuilderSettingsModal extends LightningModal {
    @api pageName = '';
    _value = '';

    connectedCallback() {
        this._value = this.pageName;
    }

    get inputValue() {
        return this._value;
    }

    handleNameChange(event) {
        this._value = event.detail.value;
    }

    handleCancel() {
        this.close();
    }

    handleSave() {
        this.close((this._value || '').trim());
    }
}
