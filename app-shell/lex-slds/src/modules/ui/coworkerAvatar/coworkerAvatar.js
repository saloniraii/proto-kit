import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-avatar — the Coworker (SentOS) per-message agent identity glyph.
 *
 * Grounded (codesearch, verified byte-identical across core 262 & 264): the real
 * Coworker agent avatar is the SLDS `utility:agent_astro` symbol — a two-path
 * 20x20 inline SVG (fill=currentColor) sitting in a rounded-SQUARE cloud-blue
 * tile. It is rendered by runtime_copilot_base/userAvatar → baseAvatar →
 * baseIcon, NOT a raster PNG and NOT a circle. We inline the verbatim glyph
 * markup from
 *   core/ui-agentforce-conversation-client-components/modules/
 *     runtime_copilot_base/baseIcon/symbols.js  (utility[].name === 'agent_astro')
 * and reproduce the tile tokens from that module's baseIcon.css
 *   [symbol='utility:agent_astro'][part='boundary']:
 *     background = --slds-g-color-palette-cloud-blue-90
 *     foreground = --slds-g-color-accent-2
 *     radius     = --slds-g-radius-border-2 (~0.5rem)
 *
 * This replaces the earlier `agentforce-astro.png` stand-in (right idea, wrong
 * artifact: raster astronaut vs. the flat vector glyph the product actually
 * ships).
 *
 * @api size  'small' (chat/typing, ~1.75rem tile) | 'hero' (landing, ~3rem tile).
 *            Defaults to 'small'.
 */
export default class CoworkerAvatar extends LightningElement {
    @api size = 'small';

    get rootClass() {
        return this.size === 'hero'
            ? 'coworker-avatar coworker-avatar_hero'
            : 'coworker-avatar';
    }
}
