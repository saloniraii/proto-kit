import { api, track } from 'lwc';
import LightningModal from 'lightning/modal';

const SWATCHES = [
    { value: '#F5B400', label: 'Yellow' },
    { value: '#5B6FD9', label: 'Blue' },
    { value: '#E84B5E', label: 'Red' },
    { value: '#7DC97D', label: 'Green' },
    { value: '#9061F9', label: 'Purple' },
    { value: '#3BB4A1', label: 'Teal' }
];

/**
 * Create/edit dialog for call collections, built on lightning/modal.
 *
 * Opened imperatively:
 *   const result = await CollectionModal.open({
 *     size: 'small', label: 'New collection',
 *     mode: 'create' | 'edit', collection: {...}
 *   });
 * Resolves to { name, iconColor, id? } on save, or undefined if dismissed.
 *
 * lightning/modal supplies the dialog chrome, focus trap, ESC handling,
 * backdrop, and focus restoration — so all of that hand-rolled logic from the
 * original prototype component is dropped here.
 */
export default class CollectionModal extends LightningModal {
    @api mode = 'create';
    @api collection;

    @track name = '';
    @track iconColor = SWATCHES[0].value;

    connectedCallback() {
        if (this.mode === 'edit' && this.collection) {
            this.name = this.collection.name || '';
            this.iconColor = this.collection.iconColor || SWATCHES[0].value;
        }
    }

    get isEdit() {
        return this.mode === 'edit';
    }

    get heading() {
        return this.isEdit ? 'Edit collection' : 'New collection';
    }

    get saveLabel() {
        return this.isEdit ? 'Save' : 'Create';
    }

    get isSaveDisabled() {
        return !this.name.trim();
    }

    get swatches() {
        return SWATCHES.map((s) => ({
            ...s,
            isSelected: s.value === this.iconColor,
            buttonClass: s.value === this.iconColor
                ? 'swatch swatch_selected'
                : 'swatch',
            style: `background-color: ${s.value};`
        }));
    }

    handleNameChange(event) {
        this.name = event.target.value;
    }

    handleSwatchClick(event) {
        this.iconColor = event.currentTarget.dataset.value;
    }

    handleCancel() {
        this.close();
    }

    handleSave() {
        const name = this.name.trim();
        if (!name) return;
        const result = { name, iconColor: this.iconColor };
        if (this.isEdit && this.collection) {
            result.id = this.collection.id;
        }
        this.close(result);
    }
}
