import { LightningElement, api } from 'lwc';
export default class GlobalShell extends LightningElement {
    @api currentPage;
    @api navItems;
    @api currentAppVariant;
    @api appItems;
    @api pagesInCurrentApp;
}
