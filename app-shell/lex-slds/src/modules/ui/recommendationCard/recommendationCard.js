import { LightningElement, api } from 'lwc';

/**
 * Recommendation carousel card. Cycles through a list of recommendations
 * (icon + title + body + CTA), with a "1/3" pager and dot indicators at the
 * bottom. Body text supports a lightweight highlight syntax — wrap tokens in
 * double-asterisks and they render as <strong>, e.g. "We've identified
 * **100 leads** who could add **$80K** to the pipeline."
 *
 * @api recommendations - array of { iconName, title, body, ctaLabel, ctaValue }
 */
export default class RecommendationCard extends LightningElement {
    _recommendations = [];
    currentIndex = 0;

    @api
    get recommendations() {
        return this._recommendations;
    }
    set recommendations(value) {
        this._recommendations = Array.isArray(value) ? value : [];
        if (this.currentIndex >= this._recommendations.length) {
            this.currentIndex = 0;
        }
    }

    get current() {
        return this._recommendations[this.currentIndex] ?? {};
    }

    get currentIcon() {
        return this.current.iconName ?? 'utility:opportunity';
    }

    get currentTitle() {
        return this.current.title ?? '';
    }

    get currentCtaLabel() {
        return this.current.ctaLabel ?? 'Take Action';
    }

    get pagerText() {
        if (!this._recommendations.length) return '';
        return `${this.currentIndex + 1}/${this._recommendations.length}`;
    }

    get pagerDots() {
        return this._recommendations.map((_, i) => {
            const isActive = i === this.currentIndex;
            return {
                index: i,
                className: isActive
                    ? 'recommendation-card__dot recommendation-card__dot_active'
                    : 'recommendation-card__dot',
                ariaSelected: isActive ? 'true' : 'false',
                ariaLabel: `Recommendation ${i + 1}`
            };
        });
    }

    get currentSegments() {
        const body = this.current.body || '';
        const segments = [];
        const parts = body.split(/(\*\*[^*]+\*\*)/g);
        parts.forEach((part, index) => {
            if (!part) return;
            const isStrong = part.startsWith('**') && part.endsWith('**');
            segments.push({
                key: `seg-${index}`,
                isStrong,
                text: isStrong ? part.slice(2, -2) : part
            });
        });
        return segments;
    }

    handleDotClick(event) {
        const idx = Number(event.currentTarget.dataset.index);
        if (!Number.isNaN(idx) && idx !== this.currentIndex) {
            this.currentIndex = idx;
        }
    }

    handleCtaClick() {
        this.dispatchEvent(
            new CustomEvent('recommendationaction', {
                detail: {
                    value: this.current.ctaValue ?? '',
                    recommendation: { ...this.current }
                },
                bubbles: true,
                composed: true
            })
        );
    }
}
