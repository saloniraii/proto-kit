import { LightningElement, api } from 'lwc';

const BAR_COLOR = '#4992FE';
const CONNECTOR_COLOR = '#A8CBFF';
const LABEL_COLOR = '#FFFFFF';
const TEXT_FONT = "600 12px 'Salesforce Sans', -apple-system, system-ui, sans-serif";

const DEFAULT_STAGES = [
    { key: 'qualification', label: 'Qualification', value: 50 },
    { key: 'discovery',     label: 'Discovery',     value: 35 },
    { key: 'proposal',      label: 'Proposal',      value: 25 },
    { key: 'negotiation',   label: 'Negotiation',   value: 17 },
    { key: 'closed-won',    label: 'Closed Won',    value: 18 },
];

/**
 * Funnel chart card — custom Canvas renderer.
 * Draws trapezoid-connected bars with value labels, stage labels on the left.
 *
 * @api title       - card title
 * @api stages      - array of { key, label, value } (sorted largest-first by default)
 */
export default class FunnelCard extends LightningElement {
    @api title = 'Total Opportunities by Stage';

    _stages = DEFAULT_STAGES;
    _initAttempts = 0;
    _resizeObserver = null;
    _canvas = null;

    @api
    get stages() {
        return this._stages;
    }
    set stages(value) {
        this._stages = Array.isArray(value) && value.length ? value : DEFAULT_STAGES;
        this.draw();
    }

    get ariaLabel() {
        return `${this.title} funnel chart`;
    }

    renderedCallback() {
        if (this._canvas) return;
        this._canvas = this.template.querySelector('canvas.funnel-card__canvas');
        if (!this._canvas) {
            if (this._initAttempts < 8) {
                this._initAttempts += 1;
                setTimeout(() => this.renderedCallback(), 50);
            }
            return;
        }
        this.draw();
        this._resizeObserver = new ResizeObserver(() => this.draw());
        this._resizeObserver.observe(this._canvas.parentElement);
    }

    disconnectedCallback() {
        if (this._resizeObserver) {
            this._resizeObserver.disconnect();
            this._resizeObserver = null;
        }
    }

    draw() {
        const canvas = this._canvas;
        if (!canvas) return;

        const wrap = canvas.parentElement;
        const labelsEl = this.template.querySelector('.funnel-card__labels');
        const dpr = window.devicePixelRatio || 1;
        const cssW = wrap.clientWidth || 300;
        const cssH = wrap.clientHeight || 280;

        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);

        const stages = this._stages;
        const n = stages.length;
        if (n === 0) return;

        const maxVal = Math.max(...stages.map((s) => s.value));
        const barH = 32;
        const connectorH = 12;
        const stackH = n * barH + (n - 1) * connectorH;
        const padTop = Math.max(6, (cssH - stackH) / 2);
        const padBot = padTop;
        const rowH = barH + connectorH;

        if (labelsEl) labelsEl.style.paddingTop = `${padTop}px`;

        const maxBarW = cssW;

        for (let i = 0; i < n; i += 1) {
            const stage = stages[i];
            const ratio = stage.value / maxVal;
            const barW = maxBarW * ratio;
            const x = (cssW - barW) / 2;
            const y = padTop + i * rowH;

            // Draw trapezoid connector to next bar
            if (i < n - 1) {
                const nextRatio = stages[i + 1].value / maxVal;
                const nextBarW = maxBarW * nextRatio;
                const nextX = (cssW - nextBarW) / 2;
                const connY = y + barH;
                const connH = connectorH;

                ctx.beginPath();
                ctx.moveTo(x, connY);
                ctx.lineTo(x + barW, connY);
                ctx.lineTo(nextX + nextBarW, connY + connH);
                ctx.lineTo(nextX, connY + connH);
                ctx.closePath();
                ctx.fillStyle = CONNECTOR_COLOR;
                ctx.fill();
            }

            // All bars are dominant blue
            ctx.beginPath();
            ctx.rect(x, y, barW, barH);
            ctx.fillStyle = BAR_COLOR;
            ctx.fill();

            // Value label — white on all bars
            ctx.fillStyle = LABEL_COLOR;
            ctx.font = TEXT_FONT;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(stage.value), cssW / 2, y + barH / 2);
        }
    }

    handleMenuSelect(event) {
        this.dispatchEvent(
            new CustomEvent('menuselect', {
                detail: { value: event.detail.value },
                bubbles: true,
                composed: true
            })
        );
    }
}
