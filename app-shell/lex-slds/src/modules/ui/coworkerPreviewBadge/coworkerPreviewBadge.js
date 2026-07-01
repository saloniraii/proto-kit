import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-preview-badge — a small "Preview" pill used to mark prototype
 * surfaces whose underlying core capability is gated OFF in production (so we
 * never imply a gated/design-only feature is GA). Reused by the chart-card
 * (PulseOnMonarch, default off) and the record-draft-card (agentic-actions POC,
 * enableAgenticActionsPoc=false) response nodes.
 *
 * Matches the sessions drawer's "Preview" pill idiom from round 4 (dashed
 * accent border, brand-base-90 fill, accent-3 text).
 *
 * @api label  override text (defaults to "Preview").
 */
export default class CoworkerPreviewBadge extends LightningElement {
    @api label = 'Preview';
}
