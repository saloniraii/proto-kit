import { LightningElement, api } from 'lwc';

export default class GlobalShell extends LightningElement {
    @api currentPage = 'home';
    @api navItems = [];
    @api currentAppVariant = 'standard';
    @api appItems = [];
    @api pagesInCurrentApp = [];
    @api isAskTabOpen = false;
    @api askTabLabel = 'Ask: Home';
    @api hideSecondaryNav = false;

    handleNavigate(event) {
        // Prevent the original child event from continuing to bubble, then relay once.
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('navigate', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }

    handleAppSwitch(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('appswitch', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }

    handleOpenAppLauncher(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('openapplauncher', {
                bubbles: true,
                composed: true,
            }),
        );
    }

    handlePanelSelect(event) {
        this.dispatchEvent(
            new CustomEvent('panelselect', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }

    handleAskOpen(event) {
        event?.stopPropagation?.();
        this.dispatchEvent(
            new CustomEvent('askopen', {
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleAskClose(event) {
        event?.stopPropagation?.();
        this.dispatchEvent(
            new CustomEvent('askclose', {
                bubbles: true,
                composed: true,
            }),
        );
    }
}
