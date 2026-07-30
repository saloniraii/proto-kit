import { LightningElement } from 'lwc';

/**
 * To Do List bottom strip — production renders this as a fixed pill at
 * the bottom-left of the Suite home viewport. Click toggles a panel
 * (not implemented in the prototype yet — clicking just bubbles a custom
 * event for the parent to consume).
 */
export default class TodoListStrip extends LightningElement {
    handleClick() {
        this.dispatchEvent(new CustomEvent('todoclick', { bubbles: true, composed: true }));
    }
}
