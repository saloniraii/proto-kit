import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';

/**
 * Home Recent Records card — compact list of recent records on the Home
 * page. Mirrors production's home:recentRecordContainer.
 *
 * @api items : array of { id, primary, icon, iconVariant, href }
 */
export default class HomeRecentRecordsCard extends LightningElement {
    @api items = [];
    @api title = 'Recent Records';

    get itemsWithKey() {
        // Per-object colored backgrounds come from SLDS's auto-applied
        // .slds-icon-standard-<name> class on lightning-icon's shadow boundary
        // part. No bespoke iconClass needed — see homeRecentRecordsCard.css
        // header comment + production source recentsItemStencil.cmp.
        return (this.items || []).map((i) => ({ ...i, key: i.id }));
    }

    get isEmpty() {
        return !this.items || this.items.length === 0;
    }

    handleItemClick(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        const item = this.items.find((i) => i.id === id);
        if (item?.href) navigate(item.href);
    }

    handleMenuSelect(event) {
        this.dispatchEvent(
            new CustomEvent('menuselect', {
                detail: { name: event.detail.value },
                bubbles: true, composed: true,
            }),
        );
    }
}
