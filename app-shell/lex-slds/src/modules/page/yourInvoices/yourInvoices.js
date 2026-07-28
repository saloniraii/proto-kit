import { LightningElement } from 'lwc';
import { getCustomerInvoices, formatCurrency } from '../../data/invoices/invoices';

export default class YourInvoices extends LightningElement {
  customerId = 'cust-acme-001';

  get invoices() {
    return getCustomerInvoices(this.customerId);
  }

  formatAmount(amount) {
    return formatCurrency(amount);
  }
}
