import { LightningElement, api } from 'lwc';

/**
 * Channel Settings sub-page. Built shows the connected outbound channels
 * with per-channel status toggles. Zero prompts the admin to connect the
 * first channel.
 */

const CHANNELS = [
    { id: 'email',    label: 'Email',           status: 'Connected',  variant: 'active',   icon: 'utility:email',     detail: 'noreply@cyberdyne.example · verified' },
    { id: 'voice',    label: 'Voice',           status: 'Connected',  variant: 'active',   icon: 'utility:call',      detail: '+1 (415) 555-0142 · US inbound' },
    { id: 'sms',      label: 'SMS',             status: 'Draft',      variant: 'draft',    icon: 'utility:sms',       detail: 'Awaiting 10DLC brand approval' },
    { id: 'web',      label: 'Web Chat',        status: 'Disabled',   variant: 'inactive', icon: 'utility:chat',      detail: 'No embed generated yet' },
    { id: 'whatsapp', label: 'WhatsApp',        status: 'Disabled',   variant: 'inactive', icon: 'utility:socialshare', detail: 'Business account not linked' },
];

export default class GcChannelSettings extends LightningElement {
    @api state = 'built';

    get isZero() { return this.state === 'zero'; }
    get isBuilt() { return this.state === 'built'; }

    get channels() { return CHANNELS; }
}
