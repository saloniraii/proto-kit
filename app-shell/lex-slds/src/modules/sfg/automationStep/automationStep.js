import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go Automation Step — one row inside a Turn On section's
 * body. Figma: SFGo Component Library, node 17161-51008 ("Embedded -
 * Automation Step", Lightning theme).
 *
 * By product rule the Turn On section only accepts Automation steps
 * (established in chat). Each step is a link to a setup destination
 * plus a status indicator on the left; stacking multiple steps forms
 * the small vertical timeline you see inside the section body.
 *
 * Three visual states drive the indicator on the left:
 *   not-started  — empty grey ring
 *   in-progress  — inline spinner
 *   complete     — blue filled circle with a white check
 *
 * The row itself is a link to the step's destination (typically a
 * Salesforce Setup page). Consumers get:
 *   - `title`      : link text
 *   - `href`       : link destination (opens in new window when
 *                    `external` is truthy — that's the default per
 *                    the Figma "Link" variant with `isExternal=true`)
 *   - `external`   : renders the small new-window icon after the title
 *                    and adds target=_blank + rel=noopener
 *   - `hideInfoIcon` : suppress the trailing info icon (default: show)
 *   - `tooltip`    : accessible label on the info icon (rendered as
 *                    the icon's alt text + a title attribute; a real
 *                    hover tooltip is a future enhancement)
 *   - `description`: optional block-level description under the title
 *   - `metadata`   : optional small green "progress insight" line
 *                    under the title/description (e.g., "Completed 3
 *                    days ago", "Ran 5 hours ago"). Figma calls this
 *                    the Progress Insight and colors it green (#2E844A).
 *   - `hideConnector` : suppress the vertical connecting line beneath
 *                    the indicator. The container (sfg-automationSteps)
 *                    sets this on the last item so the timeline caps
 *                    cleanly instead of dangling.
 *   - `hideTopConnector` : suppress the 4px connector stub above the
 *                    indicator. The container sets this on the first
 *                    item; every subsequent item shows it so the
 *                    vertical timeline reads as one continuous line.
 *                    The 4px slot itself is always present so the
 *                    indicator's optical center stays aligned with the
 *                    title's 4px top padding regardless of position.
 *
 * Events (bubble + compose):
 *   stepclick — { id, href }        fires when the title link is clicked
 *   infoclick — { id }              fires when the info icon is clicked
 *
 * The `id` in the event detail is optional; consumers who want to
 * identify which step fired should set it explicitly.
 */
export default class AutomationStep extends LightningElement {
    @api stepId = '';
    @api state = 'not-started';
    @api title = '';
    @api href = '#';
    @api external = false;
    @api hideInfoIcon = false;
    @api tooltip = '';
    @api description = '';
    @api metadata = '';
    @api hideConnector = false;
    @api hideTopConnector = false;

    get isNotStarted() {
        return this.state === 'not-started';
    }

    get isInProgress() {
        return this.state === 'in-progress';
    }

    get isComplete() {
        return this.state === 'complete';
    }

    get showInfoIcon() {
        return !this.hideInfoIcon;
    }

    get showDescription() {
        return !!this.description;
    }

    get showMetadata() {
        return !!this.metadata;
    }

    get showConnector() {
        return !this.hideConnector;
    }

    /** Class list for the 4px rail top-line — always in the DOM (so
     *  the indicator sits 4px lower and aligns optically with the
     *  title's 4px top padding), but its background is transparent
     *  on the first step of a stack (nothing above it to connect to)
     *  and grey on every subsequent step (continuous timeline). */
    get topLineClass() {
        return this.hideTopConnector
            ? 'sfg-astep__top-line sfg-astep__top-line_hidden'
            : 'sfg-astep__top-line';
    }

    get linkTarget() {
        return this.external ? '_blank' : '_self';
    }

    get linkRel() {
        // rel=noopener is required with target=_blank to prevent the
        // opened page from being able to reach back through window.opener.
        return this.external ? 'noopener noreferrer' : null;
    }

    get infoTooltip() {
        return this.tooltip || 'More information';
    }

    /** Root class list — includes the state so per-state styling can
     *  be scoped from a single stable selector. */
    get rootClass() {
        return `sfg-astep sfg-astep_${this.state}`;
    }

    /** Class list on the indicator circle wrapper so state-specific
     *  fills/borders can be applied without extra template branches. */
    get indicatorClass() {
        return `sfg-astep__indicator sfg-astep__indicator_${this.state}`;
    }

    handleTitleClick(event) {
        // Let the browser handle the actual navigation (target/rel are
        // set from `external`). Fire an event so the parent can also
        // observe the click for analytics or intercept when needed.
        this.dispatchEvent(
            new CustomEvent('stepclick', {
                detail: { id: this.stepId, href: this.href },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleInfoClick(event) {
        event.preventDefault();
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('infoclick', {
                detail: { id: this.stepId },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
