import { LightningElement, api } from 'lwc';
export default class AppLauncher extends LightningElement {
    @api apps;
    @api allItems;
    @api isOpen;
}
