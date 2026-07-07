import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-prompt-menu — one Ask-home prompt-category dropdown (Find / Catch
 * Up / Plan), reproducing SentOS chatLandingPage's lightning-button-menu of
 * canned prompts. Self-contained (a trigger button + a popover list) because the
 * app-shell's stubbed lightning-button-menu does not reliably project slotted
 * menu-items. Selecting an item emits 'promptselect' with the prompt string,
 * which the viewport submits verbatim as the opening query.
 *
 * @api label     the category label (e.g. "Find").
 * @api iconName  the trigger icon (e.g. utility:ai_search).
 * @api options   [{ key, label, value }] canned prompts.
 * Emits: 'promptselect' { value }.
 */
export default class CoworkerPromptMenu extends LightningElement {
    @api label = '';
    @api iconName;
    _options = [];
    _open = false;

    @api
    get options() {
        return this._options;
    }
    set options(val) {
        this._options = Array.isArray(val) ? val : [];
    }

    get isOpen() {
        return this._open;
    }

    get menuClass() {
        return this._open ? 'prompt-menu prompt-menu_open' : 'prompt-menu';
    }

    // A window event other sibling menus listen for, so opening one dismisses the
    // rest (they're independent instances with no shared parent state, so we
    // coordinate by broadcast rather than lifting state up).
    static OPEN_EVENT = 'coworker-promptmenu-open';

    connectedCallback() {
        window.addEventListener(CoworkerPromptMenu.OPEN_EVENT, this._onSiblingOpen);
    }

    handleTriggerClick(event) {
        event.stopPropagation();
        if (this._open) {
            this._close();
        } else {
            this._openMenu();
        }
    }

    _openMenu() {
        this._open = true;
        // Tell any other open sibling menu to close.
        window.dispatchEvent(new CustomEvent(CoworkerPromptMenu.OPEN_EVENT, {
            detail: { opener: this },
        }));
        // Close on the next outside click.
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        requestAnimationFrame(() => {
            window.addEventListener('click', this._closeOnce, { once: true });
        });
    }

    _close() {
        this._open = false;
        window.removeEventListener('click', this._closeOnce);
    }

    // A different menu opened → close this one.
    _onSiblingOpen = (event) => {
        if (event.detail?.opener !== this && this._open) {
            this._close();
        }
    };

    // Bound instance handler so add/removeEventListener match.
    _closeOnce = () => {
        this._open = false;
    };

    handleSelect(event) {
        const value = event.currentTarget.dataset.value;
        this._close();
        this.dispatchEvent(new CustomEvent('promptselect', {
            detail: { value },
            bubbles: true,
            composed: true,
        }));
    }

    disconnectedCallback() {
        window.removeEventListener('click', this._closeOnce);
        window.removeEventListener(CoworkerPromptMenu.OPEN_EVENT, this._onSiblingOpen);
    }
}
