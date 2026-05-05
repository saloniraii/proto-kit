import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';

/**
 * Welcome Mat — first-run prompt shown to Freemium users. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/freemiumWelcomeMat/ for
 * the prototype: a friendly intro panel with three action tiles and a skip
 * link. Dismissal is persisted in localStorage so the mat doesn't re-appear
 * on every demo reload.
 *
 * @api persistenceKey : localStorage key suffix (default "freemium") so
 *                       you can have per-edition mats without overlap.
 *
 * Events:
 *   dismiss      — bubbles + composed, emitted after persisting dismissal
 *   actionclick  — { actionId } bubbles + composed, when a tile is clicked
 */
const LS_PREFIX = 'proto-kit:welcomeMat:dismissed:';

const DEFAULT_ACTIONS = [
    {
        id: 'add-first-contact',
        icon: 'standard:contact',
        title: 'Add your first contact',
        description: 'Start your CRM with someone you know. Add them manually in under a minute.',
        path: '/contacts',
    },
    {
        id: 'first-email',
        icon: 'standard:email',
        title: 'Send a first email',
        description: 'Use Email Builder Lite to draft and send one — then see the tracking in Activity.',
        path: null,
    },
    {
        id: 'explore-marketing',
        icon: 'standard:marketing_actions',
        title: 'See what Marketing can do',
        description: 'Explore campaigns, flows, and CMS — unlock them anytime with Pro Suite.',
        path: '/marketing',
    },
];

export default class WelcomeMat extends LightningElement {
    @api persistenceKey = 'freemium';

    _dismissed = false;

    connectedCallback() {
        try {
            this._dismissed = !!localStorage.getItem(LS_PREFIX + this.persistenceKey);
        } catch { /* ignore */ }
    }

    get isVisible() {
        return !this._dismissed;
    }

    get actions() {
        return DEFAULT_ACTIONS.map((a) => ({ ...a, key: a.id }));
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
        const action = DEFAULT_ACTIONS.find((a) => a.id === id);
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
