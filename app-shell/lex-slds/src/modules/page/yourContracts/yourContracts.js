import { LightningElement } from 'lwc';
import { getCustomerContracts } from '../../data/contracts/contracts';

export default class YourContracts extends LightningElement {
  customerId = 'cust-acme-001';

  get contracts() {
    return getCustomerContracts(this.customerId);
  }
}
