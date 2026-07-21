import { LightningElement, api } from 'lwc';

/**
 * Vertical rail for the Agent Configuration panel. Renders `sections` as
 * an accessible list of button rows and emits `sectionchange` with the
 * clicked section id.
 */
export default class GcSideNav extends LightningElement {
    @api sections = [];
    @api activeSection;

    get title() { return 'Agent Configuration'; }

    get items() {
        return this.sections.map((s) => ({
            ...s,
            rowClass: s.isActive
                ? 'gc-nav__row gc-nav__row_active'
                : 'gc-nav__row',
        }));
    }

    handleSelect(event) {
        const sectionId = event.currentTarget.dataset.id;
        if (!sectionId) return;
        this.dispatchEvent(new CustomEvent('sectionchange', {
            detail: { sectionId },
        }));
    }
}
