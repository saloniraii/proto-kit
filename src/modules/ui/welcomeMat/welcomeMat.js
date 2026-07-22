import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';

/**
 * Welcome Mat — first-run onboarding overlay shown to Freemium users.
 *
 * Mirrors the Figma "Get-Started Initiative" welcome variant
 * (file QOQn7uHMkf85Ur91U5H4aD, node 8755:107490) with the production
 * pathway-list composition: hero heading + subtitle + 3-4 selectable
 * pathway rows + Skip-for-now control. Cross-referenced against
 * coreapp-canonical/freemiumWelcomeMat.css for type-scale + cloud-blue-30
 * heading color (#032d60).
 *
 * Dismissal is persisted in localStorage so the mat doesn't reappear
 * on every demo reload.
 *
 * @api persistenceKey : localStorage key suffix (default "freemium").
 * @api userName       : substituted into the "Welcome, {name}!" heading.
 * @api subtitle       : optional subtitle override.
 *
 * Events:
 *   dismiss      — bubbles + composed, after persisting dismissal
 *   actionclick  — { actionId } bubbles + composed, when a pathway is clicked
 */
const LS_PREFIX = 'proto-kit:welcomeMat:dismissed:';

const DEFAULT_PATHWAYS = [
    {
        id: 'process-first-lead',
        icon: 'standard:lead',
        iconstyle: 'sales',
        title: 'Process Your First Lead',
        description: 'Manage a lead from start to closed opportunity.',
        path: '/leads',
    },
    {
        id: 'support-customers',
        icon: 'standard:case',
        iconstyle: 'service',
        title: 'Support Your Customers with Cases',
        description: 'Organize customer service and a clear history of interactions.',
        path: '/cases',
    },
    {
        id: 'send-first-email',
        icon: 'standard:email',
        iconstyle: 'marketing',
        title: 'Send Your First Marketing Email',
        description: 'Design an email, pick an audience, and send it in minutes.',
        path: '/marketing',
    },
    {
        id: 'take-a-tour',
        icon: 'standard:education',
        iconstyle: 'education',
        title: 'Take a Tour',
        description: 'Quick guided walkthrough of Salesforce essentials.',
        path: null,
    },
];

export default class WelcomeMat extends LightningElement {
    @api persistenceKey = 'freemium';
    @api userName = 'Admin';
    @api subtitle;

    _dismissed = false;

    connectedCallback() {
        try {
            this._dismissed = !!localStorage.getItem(LS_PREFIX + this.persistenceKey);
        } catch { /* ignore */ }
    }

    get isVisible() {
        return !this._dismissed;
    }

    get welcomeTitle() {
        return `Welcome, ${this.userName}!`;
    }

    get subtitleResolved() {
        return this.subtitle
            || "Let's get you set up for success. Select a recommended pathway to get started.";
    }

    get pathwaysWithKey() {
        return DEFAULT_PATHWAYS.map((p) => ({
            ...p,
            key: p.id,
            iconWrapClass: `mat__pathway-icon mat__pathway-icon_${p.iconstyle}`,
        }));
    }

    handleDismiss(event) {
        event?.preventDefault?.();
        try { localStorage.setItem(LS_PREFIX + this.persistenceKey, '1'); } catch { /* ignore */ }
        this._dismissed = true;
        this.dispatchEvent(
            new CustomEvent('dismiss', { bubbles: true, composed: true }),
        );
    }

    handleActionClick(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        const action = DEFAULT_PATHWAYS.find((p) => p.id === id);
        this.dispatchEvent(
            new CustomEvent('actionclick', {
                detail: { actionId: id },
                bubbles: true,
                composed: true,
            }),
        );
        if (action?.path) {
            this.handleDismiss(event);
            navigate(action.path);
        }
    }
}
