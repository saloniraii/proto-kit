import { LightningElement, api, track } from 'lwc';

/**
 * Record Tabs — tab strip for record-page body content. Accepts a list of
 * tab definitions; each has a `name`, `label`, and optional `locked` flag.
 * Tab content is named-slot; consumers slot content keyed by tab name.
 *
 * @api tabs           : array of { name, label, locked?, featureName?, description? }
 * @api activeTab      : name of the tab that should be active on mount
 *
 * Consumer pattern:
 *   <ui-record-tabs tabs={tabs}>
 *       <div slot="related">...related list cards...</div>
 *       <div slot="details">...details form...</div>
 *   </ui-record-tabs>
 *
 * Locked tabs render with a lock icon and open ui-unlock-modal on click
 * (via the ui-locked-tab component) — they do NOT switch the active pane.
 *
 * Events dispatched:
 *   tabswitch { name } — bubbles + composed; fired when a non-locked tab activates
 */
export default class RecordTabs extends LightningElement {
    @api tabs = [];
    @api activeTab;

    @track _currentTab;

    connectedCallback() {
        if (!this._currentTab) {
            this._currentTab = this.activeTab || this._firstUnlockedTabName();
        }
    }

    _firstUnlockedTabName() {
        const firstUnlocked = (this.tabs || []).find((t) => !t.locked);
        return firstUnlocked?.name;
    }

    get tabsWithState() {
        return (this.tabs || []).map((t) => {
            const isActive = t.name === this._currentTab && !t.locked;
            const baseItem = 'slds-tabs_default__item';
            return {
                ...t,
                key: t.name,
                isLocked: !!t.locked,
                isActive,
                itemClass: isActive ? `${baseItem} slds-is-active` : baseItem,
                ariaSelected: isActive ? 'true' : 'false',
                tabindex: isActive ? 0 : -1,
            };
        });
    }

    // Static getters per known slot name; consumer templates only render the
    // slot content they need via <div slot="name">. The record-page anatomy
    // defined in Phase D uses these five names.
    get isRelatedActive() { return this._currentTab === 'related'; }
    get isDetailsActive() { return this._currentTab === 'details'; }
    get isNewsActive() { return this._currentTab === 'news'; }
    get isActivityActive() { return this._currentTab === 'activity'; }
    get isChatterActive() { return this._currentTab === 'chatter'; }

    handleTabClick(event) {
        const name = event.currentTarget.dataset.name;
        if (!name) return;
        const tab = this.tabs.find((t) => t.name === name);
        if (!tab || tab.locked) return;
        this._currentTab = name;
        this.dispatchEvent(
            new CustomEvent('tabswitch', {
                detail: { name },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleTabKeydown(event) {
        const key = event.key;
        if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') {
            return;
        }
        event.preventDefault();
        const selectable = this.tabs.filter((t) => !t.locked);
        if (!selectable.length) return;
        const idx = selectable.findIndex((t) => t.name === this._currentTab);
        let nextIdx;
        if (key === 'Home') nextIdx = 0;
        else if (key === 'End') nextIdx = selectable.length - 1;
        else if (key === 'ArrowLeft') nextIdx = idx > 0 ? idx - 1 : selectable.length - 1;
        else nextIdx = idx < selectable.length - 1 ? idx + 1 : 0;
        const next = selectable[nextIdx];
        if (next) {
            this._currentTab = next.name;
            this.dispatchEvent(
                new CustomEvent('tabswitch', {
                    detail: { name: next.name },
                    bubbles: true,
                    composed: true,
                }),
            );
        }
    }
}
