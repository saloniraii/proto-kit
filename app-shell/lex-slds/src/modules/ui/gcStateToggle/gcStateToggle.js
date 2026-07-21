import { LightningElement, api } from 'lwc';

/**
 * Floating Zero / Built state pill toggle — mirrors the reference prototype's
 * top-left toggle. Emits `statechange` with `{ state: 'zero' | 'built' }`.
 */
export default class GcStateToggle extends LightningElement {
    @api state = 'built';

    get isZero() { return this.state === 'zero'; }
    get isBuilt() { return this.state === 'built'; }

    get zeroClass() {
        return this.isZero
            ? 'gc-toggle__pill gc-toggle__pill_active'
            : 'gc-toggle__pill';
    }
    get builtClass() {
        return this.isBuilt
            ? 'gc-toggle__pill gc-toggle__pill_active'
            : 'gc-toggle__pill';
    }

    handleZero() { this._emit('zero'); }
    handleBuilt() { this._emit('built'); }

    _emit(state) {
        this.dispatchEvent(new CustomEvent('statechange', { detail: { state } }));
    }
}
