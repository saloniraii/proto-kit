import { LightningElement } from 'lwc';

/** Step 3 — Channel Settings. Tabbed configuration per outbound channel.
 * Mirrors gc-channels-revised `_channel_settings_content.html` (Web / Email /
 * Voice / SMS tabs with color-coded standard icons). */
export default class GcStepChannelSettings extends LightningElement {
    activeChannel = 'web';
    tone = 'Casual';
    language = 'English';
    fromName = 'Jarvis Agent';
    fromEmail = 'jarvis.agent@cyberdyne.example';
    greeting = "Hi there — I'm Sarah, an AI assistant from Cyberdyne. Happy to answer a couple of quick questions about your setup.";
    voicemail = "Sorry we missed you — I'll email a short summary and pick this up tomorrow morning.";

    get channels() {
        return [
            { id: 'web',   label: 'Web chat', icon: 'standard:live_chat',   color: 'blue'   },
            { id: 'email', label: 'Email',    icon: 'standard:email',       color: 'purple' },
            { id: 'voice', label: 'Voice',    icon: 'standard:voice_call',  color: 'green'  },
            { id: 'sms',   label: 'SMS',      icon: 'standard:sms',         color: 'yellow' },
        ].map((c) => ({
            ...c,
            isActive: c.id === this.activeChannel,
            tabClass: c.id === this.activeChannel ? 'gc-tabs__tab gc-tabs__tab_active' : 'gc-tabs__tab',
            iconClass: `gc-tabs__icon gc-tabs__icon_${c.color}`,
        }));
    }

    get toneOptions() {
        return [
            { label: 'Casual',       value: 'Casual' },
            { label: 'Professional', value: 'Professional' },
            { label: 'Direct',       value: 'Direct' },
            { label: 'Warm',         value: 'Warm' },
        ];
    }
    get languageOptions() {
        return [
            { label: 'English',           value: 'English' },
            { label: 'Spanish (LATAM)',   value: 'Spanish (LATAM)' },
            { label: 'French',            value: 'French' },
            { label: 'German',            value: 'German' },
            { label: 'Portuguese (BR)',   value: 'Portuguese (BR)' },
        ];
    }

    get isWeb()   { return this.activeChannel === 'web'; }
    get isEmail() { return this.activeChannel === 'email'; }
    get isVoice() { return this.activeChannel === 'voice'; }
    get isSms()   { return this.activeChannel === 'sms'; }

    handleTab(event) { this.activeChannel = event.currentTarget.dataset.id; }
    handleField(event) {
        const key = event.target.dataset.field;
        if (key) this[key] = event.detail.value;
    }
}
