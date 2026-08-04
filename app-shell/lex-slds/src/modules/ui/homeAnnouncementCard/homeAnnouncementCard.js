import { LightningElement, api } from 'lwc';

/**
 * Home Announcement card — the "Make It Your Home" panel on the Home grid.
 * Mirrors production's runtime_sales_easy/easyHomeCustomizationAnnouncement.
 *
 * @api title         : card heading (default "Make It Your Home")
 * @api announcement  : body copy / rich text
 * @api illustrationUrl : optional image for the lower half
 */
export default class HomeAnnouncementCard extends LightningElement {
    @api title = 'Make It Your Home';
    @api announcement;
    @api illustrationUrl;

    get hasIllustration() { return !!this.illustrationUrl; }

    handleMenuSelect(event) {
        this.dispatchEvent(
            new CustomEvent('menuselect', {
                detail: { name: event.detail.value },
                bubbles: true, composed: true,
            }),
        );
    }
}
