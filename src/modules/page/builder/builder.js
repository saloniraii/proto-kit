import { LightningElement } from 'lwc';
import BuilderSettingsModal from 'ui/builderSettingsModal';
import { loadPageName, savePageName } from './builderState';

/**
 * Builder route view (`page-builder`). Composes the builder chrome header with
 * a three-region body: a dockable left "Components" rail, a canvas empty state,
 * and a static right "Properties" rail. Page-name persistence is delegated to
 * the pure `builderState` helpers so localStorage access stays unit-testable.
 */
const LEFT_RAIL_BASE =
    'slds-panel slds-panel_docked slds-panel_docked-left slds-is-open builder-rail builder-rail_left slds-scrollable';

export default class Builder extends LightningElement {
    pageName;
    showLeftPanel = true;

    connectedCallback() {
        this.pageName = loadPageName();
    }

    get leftRailClass() {
        return this.showLeftPanel ? LEFT_RAIL_BASE : `${LEFT_RAIL_BASE} slds-hide`;
    }

    handleBack() {
        this.dispatchEvent(new CustomEvent('builderexit', { bubbles: true, composed: true }));
    }

    toggleLeftPanel() {
        this.showLeftPanel = !this.showLeftPanel;
    }

    closeLeftPanel() {
        this.showLeftPanel = false;
    }

    handleSave() {}

    handleSaveAs() {}

    async handleSettings() {
        const result = await BuilderSettingsModal.open({
            size: 'small',
            label: 'Page Settings',
            pageName: this.pageName,
        });
        if (result === undefined) {
            return;
        }
        this.pageName = savePageName(result);
    }
}
