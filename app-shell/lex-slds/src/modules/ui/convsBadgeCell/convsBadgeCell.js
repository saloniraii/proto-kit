import { LightningElement, api } from 'lwc';

export default class ConvsBadgeCell extends LightningElement {
    @api count = 0;
    @api rowId = '';
    @api clusterName = '';
    @api category = '';

    handleClick(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('conversationsopen', {
                detail: {
                    id: this.rowId,
                    clusterName: this.clusterName,
                    category: this.category,
                    convCount: this.count
                },
                bubbles: true,
                composed: true
            })
        );
    }
}
