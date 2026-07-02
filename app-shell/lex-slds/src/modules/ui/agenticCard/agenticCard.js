import { LightningElement, api } from 'lwc';

const DEFAULT_ICON = 'utility:sparkles';
const VISIBLE_COUNT = 3;
const SCALE_STEP = 0.1333;
const TRANSLATE_STEP = 22;

/**
 * Agentic recommendation card — stacked-carousel variant with a gradient
 * stroke on each card, a big active card up front, and 2 dimmer/shrunken
 * cards behind. Chevron-up / chevron-down cycles through the list.
 *
 * Body text supports a lightweight **bold** markdown syntax.
 *
 * @api recommendations - array of { iconName, title, body, ctaLabel, ctaValue }
 */
export default class AgenticCard extends LightningElement {
    _recommendations = [];
    activeIndex = 0;

    @api
    get recommendations() {
        return this._recommendations;
    }
    set recommendations(value) {
        this._recommendations = Array.isArray(value) ? value : [];
        if (this.activeIndex >= this._recommendations.length) {
            this.activeIndex = 0;
        }
    }

    get total() {
        return this._recommendations.length;
    }

    get visibleCards() {
        const total = this.total;
        if (total === 0) return [];
        const cards = [];
        const count = Math.min(VISIBLE_COUNT, total);
        for (let offset = 0; offset < count; offset += 1) {
            const index = (this.activeIndex + offset) % total;
            const rec = this._recommendations[index] || {};
            const isActive = offset === 0;
            const scale = Math.max(0.5, 1 - offset * SCALE_STEP);
            const translateY = offset * TRANSLATE_STEP;
            const zIndex = 10 - offset;
            const baseTransform = 'translate(-50%, -50%)';
            const style = isActive
                ? `z-index: ${zIndex}; transform: ${baseTransform};`
                : `z-index: ${zIndex}; transform: ${baseTransform} translate(0px, ${translateY}px) scale(${scale}, ${scale});`;
            cards.push({
                key: `card-${index}-${offset}`,
                index,
                isActive,
                className: isActive
                    ? 'agentic-card__item agentic-card__item_active gradient-stroke'
                    : 'agentic-card__item gradient-stroke',
                style,
                ariaHidden: isActive ? 'false' : 'true',
                iconName: rec.iconName || DEFAULT_ICON,
                title: rec.title || '',
                count: `${index + 1}/${total}`,
                segments: this._buildSegments(rec.body || ''),
                ctaLabel: rec.ctaLabel || 'Take Action',
                ctaValue: rec.ctaValue || '',
                numberLabel: String(index + 1)
            });
        }
        return cards;
    }

    get dots() {
        return this._recommendations.map((_, i) => {
            const isActive = i === this.activeIndex;
            return {
                key: `dot-${i}`,
                index: i,
                className: isActive
                    ? 'agentic-card__dot agentic-card__dot_active'
                    : 'agentic-card__dot',
                ariaSelected: isActive ? 'true' : 'false',
                ariaLabel: `Recommendation ${i + 1}`
            };
        });
    }

    _buildSegments(text) {
        if (!text) return [];
        const parts = text.split(/(\*\*[^*]+\*\*)/g);
        return parts
            .filter((p) => p.length > 0)
            .map((part, i) => {
                const isStrong = part.startsWith('**') && part.endsWith('**');
                return {
                    key: `seg-${i}`,
                    isStrong,
                    text: isStrong ? part.slice(2, -2) : part
                };
            });
    }

    handlePrev() {
        if (this.total === 0) return;
        this.activeIndex = (this.activeIndex - 1 + this.total) % this.total;
    }

    handleNext() {
        if (this.total === 0) return;
        this.activeIndex = (this.activeIndex + 1) % this.total;
    }

    handleDotClick(event) {
        const idx = Number(event.currentTarget.dataset.index);
        if (!Number.isNaN(idx) && idx !== this.activeIndex) {
            this.activeIndex = idx;
        }
    }

    handleCtaClick(event) {
        const value = event.currentTarget.dataset.value;
        const rec = this._recommendations[this.activeIndex];
        this.dispatchEvent(
            new CustomEvent('recommendationaction', {
                detail: {
                    value: value ?? '',
                    recommendation: rec ? { ...rec } : null
                },
                bubbles: true,
                composed: true
            })
        );
    }
}
