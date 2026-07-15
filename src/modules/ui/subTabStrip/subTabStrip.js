import { LightningElement, api } from 'lwc';

/**
 * Sub-Tab Strip — horizontal tab bar that renders under a page header.
 * Mirrors the Salesforce platform's per-page tab bar (Home / Getting Started
 * in production), which is server-rendered via UddTabElement; this prototype
 * equivalent is a client-side LWC.
 *
 * @api tabs        : array of { name, label }
 * @api activeTab   : name of the currently-active tab
 *
 * Events:
 *   tabchange { name } — bubbles + composed; emitted when a tab is clicked
 */
export default class SubTabStrip extends LightningElement {
    @api tabs = [];
    @api activeTab;
    @api pageTitle;
    @api showEditAction = false;

    handleEditClick() {
        this.dispatchEvent(new CustomEvent('editaction', { bubbles: true, composed: true }));
    }

    get tabsWithState() {
        return (this.tabs || []).map((t) => {
            const isActive = t.name === this.activeTab;
            const itemBase = 'slds-context-bar__item';
            return {
                ...t,
                key: t.name,
                itemClass: isActive ? `${itemBase} slds-is-active` : itemBase,
                ariaSelected: isActive ? 'true' : 'false',
                tabindex: isActive ? '0' : '-1',
            };
        });
    }

    handleTabClick(event) {
        event.preventDefault();
        const name = event.currentTarget.dataset.name;
        if (name && name !== this.activeTab) {
            this.dispatchEvent(
                new CustomEvent('tabchange', {
                    detail: { name },
                    bubbles: true,
                    composed: true,
                }),
            );
        }
    }

    handleKeydown(event) {
        const key = event.key;
        if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
        event.preventDefault();
        const names = (this.tabs || []).map((t) => t.name);
        if (!names.length) return;
        const i = names.indexOf(this.activeTab);
        const nextI = key === 'ArrowRight'
            ? (i < names.length - 1 ? i + 1 : 0)
            : (i > 0 ? i - 1 : names.length - 1);
        this.dispatchEvent(
            new CustomEvent('tabchange', {
                detail: { name: names[nextI] },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
