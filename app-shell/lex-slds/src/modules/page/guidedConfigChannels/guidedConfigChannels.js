import { LightningElement } from 'lwc';

export default class GuidedConfigChannels extends LightningElement {
    connectedCallback() {
        // Hide all proto-kit chrome when this component loads
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';

        // Hide the shell chrome elements
        const globalShell = document.querySelector('shell-global-shell');
        const globalHeader = document.querySelector('ui-global-header');
        const verticalNav = document.querySelector('chrome-vertical-nav');
        const themeSwitcher = document.querySelector('shell-theme-switcher');
        const todoList = document.querySelector('ui-todo-list-strip');

        if (globalShell) globalShell.style.display = 'none';
        if (globalHeader) globalHeader.style.display = 'none';
        if (verticalNav) verticalNav.style.display = 'none';
        if (themeSwitcher) themeSwitcher.style.display = 'none';
        if (todoList) todoList.style.display = 'none';
    }

    disconnectedCallback() {
        // Restore chrome when navigating away
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';

        const globalShell = document.querySelector('shell-global-shell');
        const globalHeader = document.querySelector('ui-global-header');
        const verticalNav = document.querySelector('chrome-vertical-nav');
        const themeSwitcher = document.querySelector('shell-theme-switcher');
        const todoList = document.querySelector('ui-todo-list-strip');

        if (globalShell) globalShell.style.display = '';
        if (globalHeader) globalHeader.style.display = '';
        if (verticalNav) verticalNav.style.display = '';
        if (themeSwitcher) themeSwitcher.style.display = '';
        if (todoList) todoList.style.display = '';
    }
}
