import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-session-item — one row in the sessions drawer Recents list.
 * States: default / hover (reveals the overflow kebab) / selected (filled
 * brand-base-90 pill + accent-1 left bar + accent-3 text). Overflow menu is
 * Delete-only (grounded: the Figma flows show no rename/pin/share).
 *
 * @api session  { id, title, isActive }
 * @api selected  whether this row is the active/selected session.
 * Emits: 'select' { id }; 'delete' { id }.
 */
export default class CoworkerSessionItem extends LightningElement {
    @api session = {};
    @api selected = false;

    _menuOpen = false;

    get rowClass() {
        return this.selected
            ? 'session-item session-item_selected'
            : 'session-item';
    }

    get menuOpen() {
        return this._menuOpen;
    }

    handleSelect() {
        this.dispatchEvent(new CustomEvent('select', {
            detail: { id: this.session.id },
            bubbles: true,
            composed: true,
        }));
    }

    handleKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.handleSelect();
        }
    }

    toggleMenu(event) {
        event.stopPropagation();
        this._menuOpen = !this._menuOpen;
    }

    handleDelete(event) {
        event.stopPropagation();
        this._menuOpen = false;
        this.dispatchEvent(new CustomEvent('delete', {
            detail: { id: this.session.id },
            bubbles: true,
            composed: true,
        }));
    }

    /** Close the overflow menu when focus leaves the row. */
    handleFocusOut(event) {
        if (!this.template.contains(event.relatedTarget)) {
            this._menuOpen = false;
        }
    }
}
