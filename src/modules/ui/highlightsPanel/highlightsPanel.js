import { LightningElement, api } from 'lwc';

/**
 * Highlights Panel — record-page header that mirrors Salesforce's
 * `force:highlightsPanel`. Top strip showing:
 *   - breadcrumb (object name > record name)
 *   - record icon + title (+ optional subtitle)
 *   - pinned fields grid (3-6 key fields)
 *   - action bar: Follow toggle, Edit, ▼ more-actions menu
 *
 * @api breadcrumb        : array of { label, href }
 * @api iconName          : SLDS icon token (default: standard:contact)
 * @api title             : record title
 * @api subtitle          : optional second line under title
 * @api pinnedFields      : array of { label, value, type?, href? }
 * @api isFollowing       : boolean — Follow button state
 *
 * Events:
 *   follow-toggle    — { isFollowing: <new state> } bubbles + composed
 *   edit             — bubbles + composed
 *   action { name }  — bubbles + composed; name from the menu item clicked
 */
export default class HighlightsPanel extends LightningElement {
    @api breadcrumb = [];
    @api iconName = 'standard:contact';
    @api title;
    @api subtitle;
    @api pinnedFields = [];
    @api isFollowing = false;

    get followLabel() {
        return this.isFollowing ? 'Following' : 'Follow';
    }

    get followIconName() {
        return this.isFollowing ? 'utility:check' : 'utility:add';
    }

    get followVariant() {
        return this.isFollowing ? 'success' : 'neutral';
    }

    get breadcrumbsWithKey() {
        return this.breadcrumb.map((b, i) => ({ ...b, key: `crumb-${i}` }));
    }

    /** First breadcrumb label, used as the object kicker above the title. */
    get objectLabel() {
        return this.breadcrumb?.[0]?.label ?? '';
    }

    get pinnedFieldsWithKey() {
        return (this.pinnedFields || []).map((f, i) => ({
            ...f,
            key: `field-${i}`,
            isEmail: f.type === 'email',
            isTel: f.type === 'tel',
            isPlain: !f.type || (f.type !== 'email' && f.type !== 'tel'),
            emailHref: f.type === 'email' ? `mailto:${f.value}` : null,
            telHref: f.type === 'tel' ? `tel:${f.value}` : null,
        }));
    }

    handleBreadcrumbClick(event) {
        // Let the anchor's own href drive navigation.
    }

    handleFollow() {
        this.dispatchEvent(
            new CustomEvent('followtoggle', {
                detail: { isFollowing: !this.isFollowing },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleEdit() {
        this.dispatchEvent(
            new CustomEvent('edit', { bubbles: true, composed: true }),
        );
    }

    handleMenuSelect(event) {
        this.dispatchEvent(
            new CustomEvent('action', {
                detail: { name: event.detail.value },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
