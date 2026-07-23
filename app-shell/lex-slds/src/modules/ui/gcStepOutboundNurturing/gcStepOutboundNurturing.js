import { LightningElement } from 'lwc';

/** Step 7 — Outbound Lead Nurturing.
 * Mirrors gc-channels-revised `_outbound_nurturing_body.html`: warning banner
 * + priority-ordered per-channel cards, each with Maximum Attempts counter
 * and Time-Between-Attempts counter with days/hours unit select. */

const MAX_ATTEMPTS = 30;
const MAX_TIME = 60;

export default class GcStepOutboundNurturing extends LightningElement {
    channels = [
        { id: 'email', name: 'Email', icon: 'standard:email',      colorClass: 'gc-ch__icon_purple', maxAttempts: 3, timeBetween: 1, unit: 'days' },
        { id: 'sms',   name: 'SMS',   icon: 'standard:sms',        colorClass: 'gc-ch__icon_yellow', maxAttempts: 3, timeBetween: 1, unit: 'days' },
        { id: 'voice', name: 'Voice', icon: 'standard:voice_call', colorClass: 'gc-ch__icon_green',  maxAttempts: 3, timeBetween: 1, unit: 'days' },
    ];

    get unitOptions() {
        return [
            { label: 'Days',  value: 'days' },
            { label: 'Hours', value: 'hours' },
        ];
    }

    get displayChannels() {
        return this.channels.map((c, i) => ({
            ...c,
            position: i + 1,
            decAttemptsDisabled: c.maxAttempts <= 1,
            incAttemptsDisabled: c.maxAttempts >= MAX_ATTEMPTS,
            decTimeDisabled:     c.timeBetween <= 1,
            incTimeDisabled:     c.timeBetween >= MAX_TIME,
            isFirst: i === 0,
            isLast:  i === this.channels.length - 1,
        }));
    }

    _update(id, patch) {
        this.channels = this.channels.map((c) => c.id === id ? { ...c, ...patch } : c);
    }

    handleDecAttempts(event) {
        const id = event.currentTarget.dataset.id;
        const c = this.channels.find((x) => x.id === id);
        if (!c || c.maxAttempts <= 1) return;
        this._update(id, { maxAttempts: c.maxAttempts - 1 });
    }
    handleIncAttempts(event) {
        const id = event.currentTarget.dataset.id;
        const c = this.channels.find((x) => x.id === id);
        if (!c || c.maxAttempts >= MAX_ATTEMPTS) return;
        this._update(id, { maxAttempts: c.maxAttempts + 1 });
    }
    handleDecTime(event) {
        const id = event.currentTarget.dataset.id;
        const c = this.channels.find((x) => x.id === id);
        if (!c || c.timeBetween <= 1) return;
        this._update(id, { timeBetween: c.timeBetween - 1 });
    }
    handleIncTime(event) {
        const id = event.currentTarget.dataset.id;
        const c = this.channels.find((x) => x.id === id);
        if (!c || c.timeBetween >= MAX_TIME) return;
        this._update(id, { timeBetween: c.timeBetween + 1 });
    }
    handleUnitChange(event) {
        const id = event.target.dataset.id;
        this._update(id, { unit: event.detail.value });
    }

    handleMoveUp(event) {
        const id = event.currentTarget.dataset.id;
        const idx = this.channels.findIndex((c) => c.id === id);
        if (idx <= 0) return;
        const next = [...this.channels];
        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
        this.channels = next;
    }
    handleMoveDown(event) {
        const id = event.currentTarget.dataset.id;
        const idx = this.channels.findIndex((c) => c.id === id);
        if (idx < 0 || idx >= this.channels.length - 1) return;
        const next = [...this.channels];
        [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
        this.channels = next;
    }
}
