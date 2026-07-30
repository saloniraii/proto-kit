import { LightningElement } from 'lwc';

export default class GuidedConfigChannels extends LightningElement {
    connectedCallback() {
        // Hide all proto-kit chrome when this component loads
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';

        // Hide the shell chrome elements
        const globalNav = document.querySelector('.shell-chrome');
        const appHeader = document.querySelector('.app-header');
        const shellNav = document.querySelector('.shell-nav');

        if (globalNav) globalNav.style.display = 'none';
        if (appHeader) appHeader.style.display = 'none';
        if (shellNav) shellNav.style.display = 'none';
    }

    disconnectedCallback() {
        // Restore chrome when navigating away
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';

        const globalNav = document.querySelector('.shell-chrome');
        const appHeader = document.querySelector('.app-header');
        const shellNav = document.querySelector('.shell-nav');

        if (globalNav) globalNav.style.display = '';
        if (appHeader) appHeader.style.display = '';
        if (shellNav) shellNav.style.display = '';
    }
}
