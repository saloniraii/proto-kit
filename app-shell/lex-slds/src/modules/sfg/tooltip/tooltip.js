import { LightningElement, api } from 'lwc';

/**
 * SLDS Tooltip — small dark-navy floating label used to explain an
 * inline icon or affordance (dependency, info, lock, etc.). Purely
 * presentational: the consumer owns show/hide state and wraps this
 * component in `<template lwc:if>`. Per SLDS spec the tooltip itself
 * is not focusable and must not contain focusable content — plain
 * text only.
 *
 * Figma: SLDS Components / Web v1, node 2794-6214 (Tooltip). Twelve
 * position variants describe the trigger-relative placement:
 *
 *   bottom-left | bottom-middle | bottom-right
 *   top-left    | top-middle    | top-right
 *   left-top    | left-middle   | left-bottom
 *   right-top   | right-middle  | right-bottom
 *
 * Each variant paints the same #032D60 pill + white Segoe UI 13/20
 * text and moves the nubbin (CSS-triangle arrow) to point at the
 * trigger. The tooltip renders as `position: absolute`; the CONSUMER
 * must give the immediate wrapping element `position: relative` so
 * the offsets anchor correctly.
 *
 * @api label    : plain-text content, rendered inside a <p>. When
 *                 omitted the tooltip renders the default <slot> so
 *                 callers can compose richer content — bold spans,
 *                 inline links + external-window icons, etc. (see
 *                 sfg-section's dependency tooltip for an example).
 * @api position : one of the twelve variants above. Default is
 *                 'bottom-middle' (mirrors SLDS default).
 * @api tooltipId : optional DOM id so a trigger can reference the
 *                 tooltip via aria-describedby.
 */
export default class Tooltip extends LightningElement {
    @api label = '';
    @api position = 'bottom-middle';
    @api tooltipId;

    get hasLabel() {
        return !!(this.label && String(this.label).trim());
    }

    get tooltipClass() {
        // Normalize any casing / whitespace so callers can pass either
        // 'bottom-left' or 'Bottom - Left' (Figma variant names).
        const raw = (this.position || 'bottom-middle')
            .toString()
            .toLowerCase()
            .replace(/\s+/g, '')
            .replace(/-+/g, '-');
        const normalized = ['bottom-left', 'bottom-middle', 'bottom-right',
            'top-left', 'top-middle', 'top-right',
            'left-top', 'left-middle', 'left-bottom',
            'right-top', 'right-middle', 'right-bottom'].includes(raw)
            ? raw
            : 'bottom-middle';
        return `sfg-tooltip sfg-tooltip_${normalized}`;
    }
}
