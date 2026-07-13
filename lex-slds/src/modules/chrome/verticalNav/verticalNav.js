import { LightningElement, api } from 'lwc';
export default class VerticalNav extends LightningElement {
    @api navItems;
    @api currentPage;
}
