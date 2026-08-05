import { LightningElement } from 'lwc';
import { linkHref, navigate } from '../../../router';

export default class Partners extends LightningElement {
  flowOneHref = linkHref('/partners');
  flowTwoHref = linkHref('/partners-flow-2');
  accountsHref = linkHref('/accounts');
  opportunitiesHref = linkHref('/opportunities');
  contactsHref = linkHref('/contacts');
  reportsHref = linkHref('/reports');

  get isFlowTwo() {
    return window.location.hash.includes('/partners-flow-2') || window.location.pathname.includes('/partners-flow-2');
  }

  get flowOneClass() {
    return this.isFlowTwo ? 'flow-tab' : 'flow-tab flow-tab_active';
  }

  get flowTwoClass() {
    return this.isFlowTwo ? 'flow-tab flow-tab_active' : 'flow-tab';
  }

  get flowOneCurrent() {
    return this.isFlowTwo ? null : 'page';
  }

  get flowTwoCurrent() {
    return this.isFlowTwo ? 'page' : null;
  }

  handleViewPartners() {
    navigate('/accounts');
  }

  handleViewOpportunities() {
    navigate('/opportunities');
  }
}
