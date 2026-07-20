import { LightningElement, api } from 'lwc';

/**
 * Overlapping circular participant initials with an optional "+N" overflow badge.
 *
 * LWC blocks dynamic inline `style` bindings, so the per-avatar background color
 * (which is data-driven, not themeable) is applied in renderedCallback via the
 * `data-color` attribute rather than a template `style={}` expression.
 */
export default class ParticipantAvatarStack extends LightningElement {
    @api participants = [];
    @api overflow = 0;

    get hasOverflow() {
        return this.overflow > 0;
    }

    get overflowLabel() {
        return `+${this.overflow}`;
    }

    renderedCallback() {
        this.template.querySelectorAll('.avatar').forEach((el) => {
            const color = el.dataset.color;
            if (color) {
                el.style.backgroundColor = color;
            }
        });
    }
}
