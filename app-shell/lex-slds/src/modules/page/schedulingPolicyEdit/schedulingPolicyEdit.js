import { LightningElement } from 'lwc';

const LEFT_NAV = [
    { id: 'feature-settings', label: 'Feature Settings', hasCaret: true },
    { id: 'salesforce-scheduler', label: 'Salesforce Scheduler', indent: 1, hasCaret: true },
    { id: 'scheduling-policies', label: 'Scheduling', afterText: ' Policies', indent: 2, active: true, hasHighlight: true, highlightText: 'Scheduling' },
    { id: 'service', label: 'Service', hasCaret: true },
    { id: 'field-service', label: 'Field Service', indent: 1, hasCaret: true },
    { id: 'scheduling-console-settings', label: 'Scheduling', afterText: ' Console Settings', indent: 2, hasHighlight: true, highlightText: 'Scheduling', multiline: true },
];

const CHECKBOX_ROWS_LEFT = [
    { id: 'match-skills', label: 'Match Skills', checked: true },
    { id: 'include-required', label: 'Include Only Required Service Resources', checked: true },
    { id: 'check-sfcal', label: 'Check Salesforce Calendar for Resource Availability', checked: true },
    { id: 'include-primary', label: 'Include Primary Service Territory Members', checked: true },
    { id: 'use-shift', label: "Use service territory member's shift", checked: true },
    { id: 'use-hours', label: "Use service territory's operating hours with shifts", checked: true, multiline: true },
];

const CHECKBOX_ROWS_RIGHT_TOP = [
    { id: 'match-skill-levels', label: 'Match Skill Levels', checked: false },
    { id: 'ignore-excluded', label: 'Ignore Excluded Service Resources', checked: false },
];

const CHECKBOX_ROWS_RIGHT_BOTTOM = [
    { id: 'include-secondary', label: 'Include Secondary Service Territory Members', checked: false },
    { id: 'enforce-hours', label: "Enforce Account's Visiting Hours", checked: false },
];

export default class SchedulingPolicyEdit extends LightningElement {
    get navItems() {
        return LEFT_NAV.map((item) => {
            const parts = ['sched-rail__item'];
            if (item.indent === 1) parts.push('sched-rail__item_l1');
            if (item.indent === 2) parts.push('sched-rail__item_l2');
            if (item.active) parts.push('sched-rail__item_active');
            if (item.multiline) parts.push('sched-rail__item_multiline');
            return { ...item, cssClass: parts.join(' ') };
        });
    }

    get leftCheckboxes() {
        return CHECKBOX_ROWS_LEFT.map((r) => ({
            ...r,
            boxClass: r.checked ? 'sched-checkbox sched-checkbox_checked' : 'sched-checkbox',
        }));
    }

    get rightCheckboxesTop() {
        return CHECKBOX_ROWS_RIGHT_TOP.map((r) => ({
            ...r,
            boxClass: r.checked ? 'sched-checkbox sched-checkbox_checked' : 'sched-checkbox',
        }));
    }

    get rightCheckboxesBottom() {
        return CHECKBOX_ROWS_RIGHT_BOTTOM.map((r) => ({
            ...r,
            boxClass: r.checked ? 'sched-checkbox sched-checkbox_checked' : 'sched-checkbox',
        }));
    }
}
