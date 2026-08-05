import { LightningElement } from 'lwc';
import { linkHref, navigate } from '../../../router';

export default class Partners extends LightningElement {
  accountsHref = linkHref('/accounts');
  opportunitiesHref = linkHref('/opportunities');
  contactsHref = linkHref('/contacts');
  reportsHref = linkHref('/reports');

  handleViewPartners() {
    navigate('/accounts');
  }

  handleViewOpportunities() {
    navigate('/opportunities');
  }
}
