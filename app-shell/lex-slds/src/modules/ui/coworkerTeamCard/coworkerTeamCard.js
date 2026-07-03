import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-team-card — the reference's step-5 "Add your team" surface: an
 * editable Slack-contact role table plus a sync CTA. This is the PRE-payoff
 * interactive beat; the "Boom — invites sent" toast is the payoff, rendered by
 * the viewport AFTER this card's `teamsync` event fires.
 *
 * Grounding: the onboarding reference lets the seller pull teammates in from
 * Slack, confirm each person's role, and sync the selected set. Roles are
 * constrained to the two selling roles ('Seller', 'Sales Manager') — there is
 * deliberately no "Administrator" option in this flow. The access list above
 * the table is the "what your team gets" reassurance the reference shows before
 * the seller commits.
 *
 * Editing model: `roster` is a FROZEN @api input, so the setter deep-copies it
 * into a private reactive field. Row edits reassign the whole array (LWC
 * reactivity is shallow-per-property) so the list re-renders and the @api input
 * is never mutated. `roleOptions` is reshaped into the {label,value} form
 * lightning-combobox expects.
 *
 * @api roster       [{ name, role, selected }] — the team to confirm.
 * @api roleOptions  [string] — allowed roles ('Seller', 'Sales Manager').
 * @api access       [string] — what teammates get access to (bullet list).
 * @api ctaLabel     primary action label (defaults to 'Sync Selected').
 * Emits (bubbles+composed): 'teamsync' { members: [{ name, role }] } for the
 * SELECTED rows only.
 */
export default class CoworkerTeamCard extends LightningElement {
    _roster = [];
    _roleOptions = [];

    @api
    get roster() {
        return this._roster;
    }
    set roster(val) {
        // Deep-copy so row edits never mutate the owner's @api input.
        this._roster = (val || []).map((member) => ({ ...member }));
    }

    @api
    get roleOptions() {
        return this._roleOptions;
    }
    set roleOptions(val) {
        this._roleOptions = val || [];
    }

    @api access = [];
    @api ctaLabel = 'Sync Selected';

    /** Reshape the plain string roles into the {label,value} combobox contract. */
    get roleComboOptions() {
        return this._roleOptions.map((role) => ({ label: role, value: role }));
    }

    /** Rows shaped for the render loop — a stable key + avatar initials per row. */
    get rows() {
        return this._roster.map((member, index) => ({
            key: `${member.name}-${index}`,
            name: member.name,
            role: member.role,
            selected: member.selected,
            initials: this.initialsFor(member.name),
        }));
    }

    get hasAccess() {
        return this.access && this.access.length > 0;
    }

    /** First-letter initials (up to two) for the avatar disc. */
    initialsFor(name) {
        return (name || '')
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join('');
    }

    handleRoleChange(event) {
        const { name } = event.target.dataset;
        const role = event.detail.value;
        this._roster = this._roster.map((member) =>
            member.name === name ? { ...member, role } : member,
        );
    }

    handleSelectChange(event) {
        const { name } = event.target.dataset;
        const selected = event.target.checked;
        this._roster = this._roster.map((member) =>
            member.name === name ? { ...member, selected } : member,
        );
    }

    handleSync() {
        const members = this._roster
            .filter((member) => member.selected)
            .map(({ name, role }) => ({ name, role }));
        this.dispatchEvent(new CustomEvent('teamsync', {
            detail: { members },
            bubbles: true,
            composed: true,
        }));
    }
}
