import { LightningElement } from 'lwc';

/** Step 5 — Qualification Settings.
 * Mirrors gc-channels-revised `_qualification_body.html`: status toggle,
 * ICP textarea, qualifying questions, per-object "Additional Data to
 * Capture" tabs with removable pills, and Return Visitor Personalization. */

const DEFAULT_LEAD_FIELDS   = ['Title', 'Annual Revenue'];
const DEFAULT_CONTACT_FIELDS = [];

export default class GcStepQualification extends LightningElement {
    active = true;
    rvpActive = true;
    activeObject = 'leads';
    fieldQuery = '';
    leadFields = [...DEFAULT_LEAD_FIELDS];
    contactFields = [...DEFAULT_CONTACT_FIELDS];

    icp = `1. Residential Customer Profile: "The Suburban Homesteader"
Demographics:
  · Age 35–65
  · Household income $75k–$150k
  · Owns a single-family home with usable lot

2. Behavioral traits:
  · Actively researching sustainability upgrades
  · Considering solar, EV, or energy storage in the next 12 months`;

    questions = `What problems are they trying to solve?
Why is the timing good for them?
What other solutions are they considering?
What happens if these problems aren't addressed in the next 3–6 months?
What would solving this problem enable you to do that you can't do now?`;

    get objectTabs() {
        return [
            { id: 'leads',    label: 'Leads',    icon: 'action:new_lead',   colorClass: 'gc-otab__icon_orange' },
            { id: 'contacts', label: 'Contacts', icon: 'action:add_contact', colorClass: 'gc-otab__icon_purple' },
        ].map((t) => ({
            ...t,
            isActive: t.id === this.activeObject,
            tabClass: t.id === this.activeObject ? 'gc-otab gc-otab_active' : 'gc-otab',
        }));
    }

    get isLeads()    { return this.activeObject === 'leads'; }
    get isContacts() { return this.activeObject === 'contacts'; }

    get leadPills()    { return this.leadFields.map((label, i) => ({ id: `l${i}`, label })); }
    get contactPills() { return this.contactFields.map((label, i) => ({ id: `c${i}`, label })); }

    handleActiveChange(event)     { this.active    = event.detail.checked; }
    handleRvpChange(event)        { this.rvpActive = event.detail.checked; }
    handleObjectTab(event)        { this.activeObject = event.currentTarget.dataset.id; }
    handleFieldQueryChange(event) { this.fieldQuery   = event.detail.value; }

    handleField(event) {
        const key = event.target.dataset.field;
        if (key) this[key] = event.detail.value;
    }

    handleRemovePill(event) {
        const label = event.currentTarget.dataset.label;
        if (!label) return;
        if (this.isLeads) {
            this.leadFields = this.leadFields.filter((f) => f !== label);
        } else {
            this.contactFields = this.contactFields.filter((f) => f !== label);
        }
    }
}
