import { LightningElement, api, track } from 'lwc';

/**
 * Left-pane list of call collections with search + per-row select/edit.
 *
 * The folder icon's background color is data-driven (each collection has its
 * own color), so it's precomputed into an `iconStyle` string getter and bound
 * with the `style` attribute — LWC allows a static style string from a getter,
 * and the value carries data, not a themeable token.
 */
export default class CollectionList extends LightningElement {
    @api collections = [];
    @api activeCollectionId;
    @track searchTerm = '';

    get filteredItems() {
        const term = this.searchTerm.trim().toLowerCase();
        return this.collections
            .filter((c) => !term || c.name.toLowerCase().includes(term))
            .map((c) => {
                const isActive = c.id === this.activeCollectionId;
                return {
                    ...c,
                    isActive,
                    itemClass: isActive
                        ? 'collectionListItem collectionListItem_active'
                        : 'collectionListItem',
                    iconStyle: `background-color: ${c.iconColor};`,
                    editLabel: `Edit ${c.name}`
                };
            });
    }

    handleSearch(event) {
        this.searchTerm = event.target.value;
    }

    handleSelect(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('select', { detail: { id } }));
    }

    handleRowKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            const id = event.currentTarget.dataset.id;
            this.dispatchEvent(new CustomEvent('select', { detail: { id } }));
        }
    }

    handleEdit(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('edit', { detail: { id } }));
    }

    handleNew() {
        this.dispatchEvent(new CustomEvent('new'));
    }
}
