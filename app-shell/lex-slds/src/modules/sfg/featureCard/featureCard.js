import { LightningElement, api } from 'lwc';
import { getCloud } from 'data/clouds';
import SnapshotModal from 'ui/snapshotModal';

/**
 * Salesforce Go feature card — one card per feature in the 3-column grid on
 * the Salesforce Go landing. Renders one of eight variants driven by @api
 * state:
 *
 *   in-progress | complete | not-started | view-only | upsell | monitor
 *   | suggested | placeholder
 *
 * Design source: SFGo Component Library nodes 2063-16093 (card frame) and
 * 6531-13669 (Action & Status footer types: Progress, Suggested, Button(s)).
 *
 * All variants share a common frame (cloud + title). The body slot is either
 * the description text (most states) or a mini progress-bar list (monitor).
 * The footer slot is a badge + primary CTA whose label/variant differ per
 * state, plus optional secondary buttons ("Button(s)" pattern) rendered to
 * the left of the primary CTA.
 *
 * @api state           : one of the eight ids above
 * @api cloud           : cloud identifier from `data/clouds` (e.g. "sales",
 *                        "service", "marketing"). The label is looked up
 *                        from that module; the icon is rendered by the
 *                        <sfg-cloud-icon> child component. Passing an
 *                        unknown id keeps the id string as the visible
 *                        label and shows no icon.
 * @api title           : feature title
 * @api description     : body copy for non-monitor states
 * @api progressItems   : [{ label, value, total }] for the monitor state
 * @api locked          : boolean; when true (or state === 'upsell') a small
 *                        lock icon renders next to the title
 * @api secondaryButtons: optional [{ id, label, icon? }] rendered as text-only
 *                        buttons left of the primary CTA. Enables the
 *                        Action & Status "Button(s)" composition (e.g.
 *                        "Take a Tour" + "Manage Configuration").
 * @api featureId       : stable feature identifier included in the cta /
 *                        action event details so a parent can route to
 *                        /setup/salesforce-go/feature/<id> without walking
 *                        the DOM.
 * @api hideCta         : suppress the footer entirely (badge + CTA + any
 *                        secondary buttons). Used when the card is a
 *                        read-only summary — e.g. the monitor card
 *                        pinned atop a completed feature page, where
 *                        the "View Details" CTA is intentionally
 *                        omitted so the top row is progress-only.
 *
 * Events dispatched:
 *   cta   { state, title, featureId }             — primary CTA click
 *   action { state, title, featureId, buttonId }  — secondary button click
 *   Both bubble + compose so a parent can wire routing without walking the DOM.
 */
const CTA_LABELS = {
    'in-progress': 'Keep Going',
    complete: 'Manage',
    'not-started': 'Set Up',
    'view-only': 'Learn More',
    upsell: 'View Feature',
    monitor: 'View Details',
    suggested: 'Set up',
    placeholder: '',
};

export default class FeatureCard extends LightningElement {
    @api state = 'in-progress';
    @api cloud = 'sales';
    @api title = 'Feature Name';
    @api description = '';
    @api progressItems;
    @api locked = false;
    @api secondaryButtons;
    @api featureId;
    @api hideCta = false;

    get cloudLabel() {
        const resolved = getCloud(this.cloud);
        return resolved ? resolved.label : this.cloud || '';
    }

    get isInProgress() {
        return this.state === 'in-progress';
    }

    get isComplete() {
        return this.state === 'complete';
    }

    get isMonitor() {
        return this.state === 'monitor';
    }

    get isUpsell() {
        return this.state === 'upsell';
    }

    get isSuggested() {
        return this.state === 'suggested';
    }

    get isPlaceholder() {
        return this.state === 'placeholder';
    }

    get showLock() {
        return this.locked || this.isUpsell;
    }

    get showDescription() {
        return !this.isMonitor && !this.isPlaceholder && this.description;
    }

    get showSnapshotLink() {
        return !this.isPlaceholder;
    }

    handleSnapshotClick(event) {
        event.preventDefault();
        SnapshotModal.open({
            size: 'medium',
            label: 'View a Snapshot',
            title: this.title,
            description: this.description,
        });
    }

    get ctaLabel() {
        return CTA_LABELS[this.state] || '';
    }

    /**
     * Filled brand button for In Progress, outlined brand button for every
     * other CTA-bearing state. Placeholder has no button.
     */
    get ctaClass() {
        if (this.isInProgress) {
            return 'sfg-fcard__cta sfg-fcard__cta_filled';
        }
        return 'sfg-fcard__cta sfg-fcard__cta_outline';
    }

    get showCta() {
        return !this.isPlaceholder && !this.hideCta && !!this.ctaLabel;
    }

    /**
     * "In Progress" (outlined) for the in-progress state; "Completed" (filled
     * green) for the complete state; "Suggested for You" (yukon lilac + icon)
     * for the suggested state; nothing for the rest.
     */
    get badgeLabel() {
        if (this.isInProgress) return 'In Progress';
        if (this.isComplete) return 'Completed';
        if (this.isSuggested) return 'Suggested for You';
        return '';
    }

    get badgeClass() {
        if (this.isInProgress) {
            return 'sfg-fcard__badge sfg-fcard__badge_neutral';
        }
        if (this.isComplete) {
            return 'sfg-fcard__badge sfg-fcard__badge_success';
        }
        if (this.isSuggested) {
            return 'sfg-fcard__badge sfg-fcard__badge_suggested';
        }
        return 'sfg-fcard__badge';
    }

    get badgeIcon() {
        return this.isSuggested ? 'utility:einstein' : null;
    }

    get showBadge() {
        return !!this.badgeLabel;
    }

    get computedSecondaryButtons() {
        if (!this.secondaryButtons || !Array.isArray(this.secondaryButtons)) {
            return [];
        }
        return this.secondaryButtons.map((btn, idx) => ({
            id: btn.id || `secondary-${idx}`,
            label: btn.label || '',
            icon: btn.icon || null,
            hasIcon: !!btn.icon,
        }));
    }

    get hasSecondaryButtons() {
        return this.computedSecondaryButtons.length > 0;
    }

    get hostClass() {
        const base = 'sfg-fcard';
        if (this.isPlaceholder) return `${base} sfg-fcard_placeholder`;
        return base;
    }

    get computedProgressItems() {
        if (!this.progressItems || !Array.isArray(this.progressItems)) {
            return [];
        }
        return this.progressItems.map((item, idx) => {
            const value = Number(item.value) || 0;
            const total = Number(item.total) || 1;
            const pct = Math.max(0, Math.min(100, (value / total) * 100));
            // Two-segment progress bar (Figma node 2063-16029): fill
            // and remaining track are flex siblings, so we expose
            // matched flex-grow ratios instead of a single width %.
            // Both segments render at all times (even at 0/100) so
            // the 2px gap layout stays predictable.
            return {
                key: `${item.label}-${idx}`,
                label: item.label,
                total: `${total} total`,
                fillStyle: `flex: ${pct} 0 0;`,
                trackStyle: `flex: ${100 - pct} 0 0;`,
            };
        });
    }

    handleCtaClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('cta', {
                detail: {
                    state: this.state,
                    title: this.title,
                    featureId: this.featureId,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleSecondaryClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('action', {
                detail: {
                    state: this.state,
                    title: this.title,
                    featureId: this.featureId,
                    buttonId: event.currentTarget.dataset.id,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
