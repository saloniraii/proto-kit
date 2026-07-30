import { LightningElement } from 'lwc';

export default class GuidedConfigChannels extends LightningElement {
    connectedCallback() {
        // Inject CSS to hide all proto-kit chrome elements
        const styleId = 'gc-channels-hide-chrome';

        if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.textContent = `
                shell-global-shell,
                ui-global-header,
                chrome-vertical-nav,
                shell-theme-switcher,
                ui-todo-list-strip {
                    display: none !important;
                }
                body {
                    overflow: hidden !important;
                }
            `;
            document.head.appendChild(style);
        }
    }

    disconnectedCallback() {
        // Remove the style when navigating away
        const style = document.getElementById('gc-channels-hide-chrome');
        if (style) {
            style.remove();
        }
        document.body.style.overflow = '';
    }
}
