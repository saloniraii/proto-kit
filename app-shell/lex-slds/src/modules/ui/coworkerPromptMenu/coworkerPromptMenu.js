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

    toggle() {
        this._open = !this._open;
    }

    handleTriggerClick(event) {
        event.stopPropagation();
        this.toggle();
        if (this._open) {
            // Close on the next outside click.
            // eslint-disable-next-line @lwc/lwc/no-async-operation
            requestAnimationFrame(() => {
                window.addEventListener('click', this._closeOnce, { once: true });
            });
        }
    }

    // Bound instance handler so add/removeEventListener match.
    _closeOnce = () => {
        this._open = false;
    };

    handleSelect(event) {
        const value = event.currentTarget.dataset.value;
        this._open = false;
        this.dispatchEvent(new CustomEvent('promptselect', {
            detail: { value },
            bubbles: true,
            composed: true,
        }));
    }

    disconnectedCallback() {
        window.removeEventListener('click', this._closeOnce);
    }
}
