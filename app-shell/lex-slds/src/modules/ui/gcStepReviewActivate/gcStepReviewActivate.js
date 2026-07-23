import { LightningElement } from 'lwc';

/** Step 8 — Review and Activate.
 * Mirrors gc-channels-revised `_step_05_review.html`: Next Steps list,
 * template card, Agent Details grid, and pill summaries per section. */
export default class GcStepReviewActivate extends LightningElement {
    agentName = 'Buyer Engagement Agent';
    language = 'English';
    companyName = 'Cyberdyne Systems';

    get corePills() {
        return [
            { id: 'p1', label: 'Company Description' },
            { id: 'p2', label: 'Primary Value Proposition' },
            { id: 'p3', label: 'Key Achievements' },
            { id: 'p4', label: 'Topics to Avoid' },
        ];
    }
    get rulePills() {
        return [
            { id: 'r1', label: 'Rule 1 · Web chat · pricing' },
            { id: 'r2', label: 'Rule 2 · Email · dormant account' },
        ];
    }
    get qualPills() {
        return [
            { id: 'q1', label: 'Customer Profile' },
            { id: 'q2', label: 'Qualifying Questions' },
        ];
    }
    get channels() {
        return [
            { id: 'web',   label: 'Web Chat Settings',  colorClass: 'gc-ch__dot_blue',   fields: [
                { k: 'Tone',        v: 'Casual' },
                { k: 'Disclosures', v: 'AI Disclosure' },
            ]},
            { id: 'email', label: 'Email Settings',     colorClass: 'gc-ch__dot_purple', fields: [
                { k: 'Tone',              v: 'Casual' },
                { k: 'From',              v: 'Jarvis Agent <jarvis.agent@cyberdyne.example>' },
                { k: 'Subscription',      v: 'Email Campaign 1' },
                { k: 'Nudges',            v: '5 Times' },
            ]},
            { id: 'voice', label: 'Voice Settings',     colorClass: 'gc-ch__dot_green',  fields: [
                { k: 'Inbound Greeting',  v: 'Thanks for calling. How can I help you today?' },
                { k: 'Disclosures',       v: 'AI Disclosure' },
            ]},
            { id: 'sms',   label: 'SMS Settings',       colorClass: 'gc-ch__dot_yellow', fields: [
                { k: 'Tone',   v: 'Casual' },
                { k: 'Nudges', v: '3 Times' },
            ]},
        ];
    }

    handleActivate() {
        this.dispatchEvent(new CustomEvent('activate'));
    }
}
