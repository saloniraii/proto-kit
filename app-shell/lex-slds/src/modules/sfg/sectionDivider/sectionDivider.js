import { LightningElement, api } from 'lwc';
import { linkHref } from '../../../router';

/**
 * Salesforce Go section divider (SFGo Component Library node 17172-20031).
 * A one-line header that separates the grouped feature-card grids on the
 * landing:
 *
 *   [Label] [chevron]  ────────────────────  View All (X)
 *
 * The label + small chevron sit on the left, a horizontal hairline fills
 * the gap, and a "View All (X)" link on the right routes to that
 * section's dedicated page. X is the number of cards in the section.
 *
 * @api label     : section title displayed on the left
 * @api count     : number of cards in this section (shown in parentheses
 *                  next to "View All")
 * @api sectionId : URL slug for the section — used to build the "View All"
 *                  href to /setup/salesforce-go/section/<id>. When omitted
 *                  the "View All" link is not rendered.
 * @api type      : "customizable" (default) renders the full row with the
 *                  overflow-menu chevron + optional "View All" link
 *                  (Figma node 17007-199804). "basic" renders label +
 *                  bottom border only — no chevron, no "View All"
 *                  (Figma node 51273-22414 / 17007-199902).
 */
export default class SectionDivider extends LightningElement {
    @api label = '';
    @api count = 0;
    @api sectionId;
    @api type = 'customizable';

    get isBasic() {
        return this.type === 'basic';
    }

    /** Overflow-menu chevron + "View All" only exist on the
     *  customizable variant; the basic variant is label + rule only. */
    get isCustomizable() {
        return !this.isBasic;
    }

    get hasViewAll() {
        return this.isCustomizable && !!this.sectionId;
    }

    /** "View All (12)" — parens only when we have a count. */
    get viewAllLabel() {
        return this.count > 0 ? `View All (${this.count})` : 'View All';
    }

    get viewAllHref() {
        if (!this.sectionId) return '#';
        return linkHref(`/setup/salesforce-go/section/${this.sectionId}`);
    }
}
