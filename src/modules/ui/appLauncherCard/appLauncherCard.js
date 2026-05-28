import { LightningElement, api } from 'lwc';

/**
 * One app card in the App Launcher's "Apps" grid. Mirrors the production
 * Salesforce App Launcher card layout: icon tile, title link, description,
 * star (favourite) toggle, drag handle (visual only in the prototype).
 *
 * @api app: { id, label, icon, description, href, isCurrent, isStarred }
 *
 * Events dispatched:
 *   appswitch { app: <id> }    — bubbles + composed; fires on title/icon click
 *   star      { app: <id>, isStarred: <bool> } — fires on star toggle
 */
export default class AppLauncherCard extends LightningElement {
    @api app;

    get starIcon() {
        return this.app?.isStarred
            ? 'utility:favorite'
            : 'utility:favorite_alt';
    }

    get starVariant() {
        return this.app?.isStarred ? 'brand' : 'border-filled';
    }

    get starAltText() {
        return this.app?.isStarred
            ? `Unstar ${this.app?.label}`
            : `Star ${this.app?.label}`;
    }

    handleSwitch(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('appswitch', {
                detail: { app: this.app?.id },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleStarToggle(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('star', {
                detail: { app: this.app?.id, isStarred: !this.app?.isStarred },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
