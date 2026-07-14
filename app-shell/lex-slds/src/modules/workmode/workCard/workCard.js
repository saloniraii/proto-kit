import { LightningElement, api } from 'lwc';

export default class WorkCard extends LightningElement {
    @api title = 'Research Lead';
    @api subtitle = 'Qualify lead';
    @api buttonLabel = 'Action';

    handleClick() {
        this.dispatchEvent(new CustomEvent('cardaction'));
    }
}