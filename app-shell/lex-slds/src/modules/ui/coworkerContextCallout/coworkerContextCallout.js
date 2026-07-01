import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-context-callout — the single badged confirmation surface for beat
 * 3 (user-context capture). Renders as an SLDS Callout: a data-cloud icon, the
 * "saved to your user context" message, and a "Proposed" badge whose tooltip
 * names the real backing primitives.
 *
 * Grounding (vault 13): the reusable cross-surface user-context store (Data Cloud
 * Knowledge Graph behind a hosted MCP server, AIP-321) is a COMPOSITION of real
 * primitives at mixed maturity — so this is the ONLY beat-3 pixel, and it carries
 * a Proposed badge. A headless MCP client has no render surface, so there is
 * deliberately NO graph visualization here (that would be UI theater).
 *
 * @api heading, @api body — content (from data/coworkerUserContext).
 * @api badge, @api badgeDetail — the maturity badge + its tooltip detail.
 */
export default class CoworkerContextCallout extends LightningElement {
    @api heading = '';
    @api body = '';
    @api badge = 'Proposed';
    @api badgeDetail = '';
}
