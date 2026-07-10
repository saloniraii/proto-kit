import { LightningElement, api } from 'lwc';

/**
 * Container for a vertical stack of sfg-automation-step atoms.
 *
 * Per product rule the Turn On section only accepts Automation steps;
 * this container is the standard way to project that list into the
 * section's body slot. Responsibilities:
 *
 *   - Iterate the caller-supplied `steps` array and render one
 *     sfg-automation-step per record.
 *   - Auto-hide the vertical connector line on the last step so the
 *     timeline caps cleanly instead of dangling below the final row.
 *   - Forward each step's `stepclick` / `infoclick` events (they
 *     already bubble + compose, so no manual re-dispatch is needed).
 *
 * `steps` shape:
 *   {
 *     id?:          string,       // recommended so events identify the step
 *     state:        'not-started' | 'in-progress' | 'complete',
 *     title:        string,       // link text
 *     href?:        string,
 *     external?:    boolean,      // opens in new window
 *     hideInfoIcon?: boolean,
 *     tooltip?:     string,       // info-icon accessible label
 *     description?: string,       // optional block under the title
 *     metadata?:    string,       // optional green progress-insight line
 *   }
 */
export default class AutomationSteps extends LightningElement {
    @api steps;

    /** Steps prepared for the template — key + connector flags derived
     *  from position. All original fields pass through. The first step
     *  gets `hideTopConnector` (nothing above it to connect to); the
     *  last step gets `hideConnector` (nothing below). Everything else
     *  shows both so the timeline reads as one continuous line. */
    get computedSteps() {
        if (!Array.isArray(this.steps) || this.steps.length === 0) {
            return [];
        }
        const last = this.steps.length - 1;
        return this.steps.map((step, idx) => ({
            key: step.id || `astep-${idx}`,
            stepId: step.id || `astep-${idx}`,
            state: step.state || 'not-started',
            title: step.title || '',
            href: step.href || '#',
            external: !!step.external,
            hideInfoIcon: !!step.hideInfoIcon,
            tooltip: step.tooltip || '',
            description: step.description || '',
            metadata: step.metadata || '',
            hideTopConnector: idx === 0,
            hideConnector: idx === last,
        }));
    }

    get hasSteps() {
        return this.computedSteps.length > 0;
    }
}
