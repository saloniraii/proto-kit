import { LightningElement, api } from 'lwc';

/**
 * Builder chrome header, hand-rolled on the SLDS `slds-builder-header` +
 * `slds-builder-toolbar` blueprints (no Lightning Base Component equivalent
 * exists). Emits bubbling/composed events so a route-level page can own the
 * navigation, settings, and save behavior; the toolbar action regions are
 * exposed as `toolbar-actions-left` / `toolbar-actions-right` slots.
 */
export default class BuilderHeader extends LightningElement {
    @api appName = 'Builder';
    @api documentTitle = 'Untitled';
    @api showToolbar = false;

    handleBack(event) {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent('back', { bubbles: true, composed: true }));
    }

    handleSettings(event) {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent('settings', { bubbles: true, composed: true }));
    }

    handleSave() {
        this.dispatchEvent(new CustomEvent('save', { bubbles: true, composed: true }));
    }

    handleSaveAs() {
        this.dispatchEvent(new CustomEvent('saveas', { bubbles: true, composed: true }));
    }
}
