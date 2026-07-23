import { LightningElement, api } from 'lwc';

/**
 * Right-rail "Preview Agent" panel.
 *
 * Mirrors the reference (gc-channels-revised `_agent_preview_panel_aside.html`)
 * without duplicating its 3,000-line implementation — surfaces the essential
 * signal: a channel picker, a scenario picker, an illustrated empty state,
 * and a Save-and-Preview CTA. Emits `preview` when the CTA is clicked.
 *
 * @api channel  - Selected channel id (default: web). Passed as a plain
 *                 string to keep the component API dumb; parent chooses.
 * @api scenario - Selected scenario id (default: inbound-inquiry).
 */
export default class GcAgentPreview extends LightningElement {
    @api channel  = 'web';
    @api scenario = 'inbound-inquiry';

    get channelOptions() {
        return [
            { label: 'Web chat',      value: 'web',   iconClass: 'gc-ap__disc gc-ap__disc_web',   icon: 'standard:live_chat'  },
            { label: 'Email',         value: 'email', iconClass: 'gc-ap__disc gc-ap__disc_email', icon: 'standard:email'      },
            { label: 'Voice',         value: 'voice', iconClass: 'gc-ap__disc gc-ap__disc_voice', icon: 'standard:voice_call' },
            { label: 'SMS',           value: 'sms',   iconClass: 'gc-ap__disc gc-ap__disc_sms',   icon: 'standard:sms'        },
        ];
    }

    get channelPickerOptions() {
        return this.channelOptions.map((c) => ({ label: c.label, value: c.value }));
    }

    get scenarioOptions() {
        return [
            { label: 'Inbound Inquiry',     value: 'inbound-inquiry' },
            { label: 'Follow-up Nudge',     value: 'follow-up' },
            { label: 'Meeting Booked',      value: 'meeting-booked' },
            { label: 'Objection Handling',  value: 'objection' },
        ];
    }

    get selectedChannel() {
        return this.channelOptions.find((c) => c.value === this.channel) || this.channelOptions[0];
    }

    handleChannelChange(event)  { this.channel = event.detail.value; }
    handleScenarioChange(event) { this.scenario = event.detail.value; }

    handleRestart() {
        this.dispatchEvent(new CustomEvent('restart'));
    }
    handlePreview() {
        this.dispatchEvent(new CustomEvent('preview', {
            detail: { channel: this.channel, scenario: this.scenario },
        }));
    }
}
