import { LightningElement } from 'lwc';

export default class YourAccount extends LightningElement {
  handleNavigate(event) {
    const page = event.currentTarget.dataset.page;
    this.dispatchEvent(new CustomEvent('navigate', {
      detail: { path: `/your-account/${page}` },
      bubbles: true,
      composed: true
    }));
  }
}
