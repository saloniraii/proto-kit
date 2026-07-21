import { LightningElement, api } from 'lwc';

/**
 * Full Knowledge Center sub-page. Built state shows the three top-level
 * knowledge domains (Sources, Messaging, Q&A). Zero state pushes admins
 * into the same domain-scan flow the MVP tab surfaces.
 */

const DOMAINS = [
    {
        id: 'sources',
        label: 'Knowledge Sources',
        description: '4 sources · last synced 2 hours ago',
        icon: 'utility:knowledge_base',
    },
    {
        id: 'messaging',
        label: 'Messaging',
        description: '12 outbound templates · 3 needing review',
        icon: 'utility:messaging_conversations',
    },
    {
        id: 'qa',
        label: 'Q&A',
        description: '86 answers · 4 unanswered escalations',
        icon: 'utility:question_mark',
    },
];

export default class GcKnowledgeCenter extends LightningElement {
    @api state = 'built';

    get isZero() { return this.state === 'zero'; }
    get isBuilt() { return this.state === 'built'; }

    get domains() { return DOMAINS; }
}
