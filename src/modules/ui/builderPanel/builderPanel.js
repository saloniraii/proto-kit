import { LightningElement, api } from 'lwc';

/**
 * Titled panel container used by the Builder rails. Named `builderPanel`
 * (tag `ui-builder-panel`) to avoid colliding with the shell `panel`
 * component. Renders a `slds-panel` header/body and projects arbitrary
 * content through the default slot; an optional close button emits a
 * bubbling/composed `close` event.
 */
export default class BuilderPanel extends LightningElement {
    @api title = '';
    @api showClose = false;

    handleClose() {
        this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    }
}
