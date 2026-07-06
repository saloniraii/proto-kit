import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';

/**
 * Setup left rail shared across every page under /setup — the Salesforce Go
 * landing and every /setup/salesforce-go/feature/:id detail page. Owns the
 * static nav tree (top-level items + expandable sections), search input, and
 * per-item selection highlight. Sticks to the top of its scroll container
 * and fills the viewport height, matching the treatment on the landing.
 *
 * Only "Salesforce Go" navigates today (back to the Salesforce Go landing);
 * every other item is a highlight-only prototype target. Parents can extend
 * routing later by listening for the `itemselect` event dispatched on every
 * click.
 *
 * @api selected  : id of the item to render as active. Defaults to
 *                  'salesforce-go' so the rail lights up correctly for both
 *                  the landing and every child feature page.
 *
 * Events:
 *   itemselect  bubbles + composed; detail = { id }
 */

const TOP_ITEMS = [
    { id: 'setup-home', label: 'Setup Home' },
    { id: 'salesforce-go', label: 'Salesforce Go' },
    { id: 'service-cloud-reports', label: 'Service Cloud Reports' },
    { id: 'release-updates', label: 'Release Updates' },
    { id: 'lightning-usage', label: 'Lightning Usage' },
    { id: 'agentexchange-offers', label: 'AgentExchange Offers' },
    { id: 'sales-cloud-everywhere', label: 'Sales Cloud Everywhere' },
];

const SECTIONS = [
    {
        id: 'administration',
        label: 'Administration',
        items: [
            { id: 'users', label: 'Users' },
            { id: 'data', label: 'Data' },
            { id: 'email', label: 'Email' },
        ],
    },
    {
        id: 'platform-tools',
        label: 'Platform Tools',
        items: [
            { id: 'apps', label: 'Apps' },
            { id: 'feature-settings', label: 'Feature Settings' },
            { id: 'heroku', label: 'Heroku' },
            { id: 'mulesoft', label: 'MuleSoft' },
            { id: 'einstein', label: 'Einstein' },
            { id: 'agentforce-coworker', label: 'Agentforce Coworker' },
            { id: 'objects-and-fields', label: 'Objects and Fields' },
            { id: 'events', label: 'Events' },
            { id: 'process-automation', label: 'Process Automation' },
            { id: 'user-interface', label: 'User Interface' },
            { id: 'custom-code', label: 'Custom Code' },
        ],
    },
];

/**
 * Items with a hard destination — clicking them navigates instead of merely
 * updating the highlight. Kept intentionally tiny; add routes here (not new
 * per-item handlers) as more setup pages come online.
 */
const NAV_TARGETS = {
    'salesforce-go': '/setup/salesforce-go',
};

export default class SetupNav extends LightningElement {
    @api selected = 'salesforce-go';

    _expanded = new Set();
    _query = '';
    _override; // when user clicks another item, override the highlight locally

    get effectiveSelected() {
        return this._override ?? this.selected;
    }

    get topItems() {
        const current = this.effectiveSelected;
        return TOP_ITEMS.map((it) => ({
            ...it,
            itemClass: it.id === current
                ? 'sfg-nav__item sfg-nav__item_selected'
                : 'sfg-nav__item',
            ariaCurrent: it.id === current ? 'page' : null,
        }));
    }

    get sections() {
        const current = this.effectiveSelected;
        return SECTIONS.map((sec) => {
            const isExpanded = this._expanded.has(sec.id);
            return {
                ...sec,
                isExpanded,
                toggleClass: isExpanded
                    ? 'sfg-nav__section-toggle sfg-nav__section-toggle_open'
                    : 'sfg-nav__section-toggle',
                items: sec.items.map((it) => ({
                    ...it,
                    itemClass: it.id === current
                        ? 'sfg-nav__item sfg-nav__item_selected'
                        : 'sfg-nav__item',
                    ariaCurrent: it.id === current ? 'page' : null,
                })),
            };
        });
    }

    handleQueryChange(event) {
        this._query = event.target.value || '';
    }

    handleItemClick(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        this._override = id;
        this.dispatchEvent(
            new CustomEvent('itemselect', {
                detail: { id },
                bubbles: true,
                composed: true,
            }),
        );
        const target = NAV_TARGETS[id];
        if (target) navigate(target);
    }

    handleSectionToggle(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        const next = new Set(this._expanded);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }
        this._expanded = next;
    }
}
