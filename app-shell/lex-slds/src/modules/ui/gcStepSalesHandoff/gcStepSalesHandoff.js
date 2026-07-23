import { LightningElement } from 'lwc';

/** Step 6 — Sales Handoff. Assignment strategy + rep notifications. */
export default class GcStepSalesHandoff extends LightningElement {
    strategy = 'round-robin';
    channel = 'slack';
    slackChannel = '#buyer-engagement-alerts';
    sla = 'immediate';
    autoCreateTask = true;

    get strategyOptions() {
        return [
            { label: 'Round-robin across AEs',       value: 'round-robin' },
            { label: 'Territory-based assignment',   value: 'territory' },
            { label: 'Named account owners',         value: 'named' },
            { label: 'Manual assignment (SDR triage)', value: 'manual' },
        ];
    }
    get channelOptions() {
        return [
            { label: 'Slack DM + channel',       value: 'slack' },
            { label: 'Email',                    value: 'email' },
            { label: 'Salesforce task only',     value: 'task'  },
            { label: 'Push notification',        value: 'push'  },
        ];
    }
    get slaOptions() {
        return [
            { label: 'Immediate (< 60 sec)',     value: 'immediate' },
            { label: 'Within 5 min',             value: 'five' },
            { label: 'Within 15 min',            value: 'fifteen' },
            { label: 'Within 1 hour',            value: 'hour' },
        ];
    }
    handleChange(event) {
        const key = event.target.dataset.field;
        if (key) this[key] = event.detail.value;
    }
    handleTaskToggle(event) { this.autoCreateTask = event.detail.checked; }
}
