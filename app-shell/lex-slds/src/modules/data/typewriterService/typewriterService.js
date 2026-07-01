/**
 * TypewriterService — a faithful, dependency-free port of the SentOS/ACC
 * streaming token renderer (runtime_copilot_base/common/typewriterService.ts,
 * grounded p4/262-patch).
 *
 * The real product streams assistant TEXT progressively: a service buffers
 * accumulated text, animates it out char-by-char via requestAnimationFrame,
 * and calls onUpdate(displayedText) each frame. This is that engine, reduced to
 * what a prototype needs — same public API surface and the same default feel so
 * the animation reads as authentic:
 *   - charsPerFrame = 3, frameDelayMs = 15 (~67fps)  [shipped CONFIG defaults]
 *   - adaptive speed tiers by pending length (>300 → 4, >600 → 5, >1000 → 7)
 *   - an inline cursor marker "▏" appended while animating, blinked in JS
 *     (shipped avoids CSS @keyframes because they can't cross shadow DOM)
 *
 * Ownership model (shipped): a data component owns one service per message and
 * feeds it accumulated text via addChunk(); onUpdate delivers the FULL displayed
 * text each frame (not deltas). Here the viewport owns one transient service per
 * agent turn and writes the emitted text onto the message record.
 *
 * API (subset of shipped): addChunk(accumulatedText), skipToEnd(),
 * getDisplayedText(), isAnimating(), destroy().
 */

const CONFIG = Object.freeze({
    charsPerFrame: 3,
    frameDelayMs: 15,
    // Adaptive tiers: when a lot of text is pending, speed up so long answers
    // don't lag (shipped thresholds/values).
    tiers: [
        { over: 1000, cpf: 7 },
        { over: 600, cpf: 5 },
        { over: 300, cpf: 4 },
    ],
    cursorMarker: '▏',
    cursorBlinkMs: 500,
});

export class TypewriterService {
    /**
     * @param {(text: string) => void} onUpdate  called each frame with the FULL
     *        displayed text (including the cursor marker when visible).
     * @param {object} [options] { renderCursor = true }
     */
    constructor(onUpdate, options = {}) {
        this._onUpdate = typeof onUpdate === 'function' ? onUpdate : () => {};
        this._renderCursor = options.renderCursor !== false;
        this._full = ''; // accumulated target text
        this._shown = 0; // number of chars currently displayed
        this._raf = null;
        this._blinkTimer = null;
        this._cursorOn = true;
        this._destroyed = false;
    }

    /** Feed the accumulated (not delta) target text; kicks the animation. */
    addChunk(accumulatedText) {
        if (this._destroyed) return;
        this._full = accumulatedText || '';
        if (this._shown > this._full.length) this._shown = this._full.length;
        this._ensureBlink();
        this._ensureRaf();
    }

    /** Jump straight to the end (used on skip / reduced-motion). */
    skipToEnd() {
        if (this._destroyed) return;
        this._shown = this._full.length;
        this._cancelRaf();
        this._emit();
        this._stopBlink();
    }

    getDisplayedText() {
        return this._full.slice(0, this._shown);
    }

    isAnimating() {
        return this._shown < this._full.length;
    }

    destroy() {
        this._destroyed = true;
        this._cancelRaf();
        this._stopBlink();
    }

    // -- internals ---------------------------------------------------------

    _charsPerFrame() {
        const pending = this._full.length - this._shown;
        for (const tier of CONFIG.tiers) {
            if (pending > tier.over) return tier.cpf;
        }
        return CONFIG.charsPerFrame;
    }

    _ensureRaf() {
        if (this._raf != null) return;
        const step = () => {
            this._raf = null;
            if (this._destroyed) return;
            if (this._shown < this._full.length) {
                this._shown = Math.min(this._full.length, this._shown + this._charsPerFrame());
                this._emit();
                // Throttle to ~frameDelayMs between frames (shipped ~67fps).
                this._raf = setTimeout(step, CONFIG.frameDelayMs);
            } else {
                // Done — emit final (drops the cursor once idle).
                this._emit();
                this._stopBlink();
            }
        };
        this._raf = setTimeout(step, CONFIG.frameDelayMs);
    }

    _cancelRaf() {
        if (this._raf != null) {
            clearTimeout(this._raf);
            this._raf = null;
        }
    }

    _ensureBlink() {
        if (!this._renderCursor || this._blinkTimer != null) return;
        this._blinkTimer = setInterval(() => {
            this._cursorOn = !this._cursorOn;
            // Only re-emit for the blink while still animating.
            if (this.isAnimating()) this._emit();
        }, CONFIG.cursorBlinkMs);
    }

    _stopBlink() {
        if (this._blinkTimer != null) {
            clearInterval(this._blinkTimer);
            this._blinkTimer = null;
        }
        this._cursorOn = false;
    }

    _emit() {
        const base = this._full.slice(0, this._shown);
        const showCursor = this._renderCursor && this.isAnimating() && this._cursorOn;
        this._onUpdate(showCursor ? base + CONFIG.cursorMarker : base);
    }
}

export { CONFIG as TYPEWRITER_CONFIG };
