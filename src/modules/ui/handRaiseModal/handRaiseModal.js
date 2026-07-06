import LightningModal from 'lightning/modal';
import { api } from 'lwc';

/**
 * Hand-Raise Modal — contact-sales form stub. Mirrors
 * core/ui-online-sales-components/modules/runtime_online_sales/handRaiseModal/
 * for the prototype: First Name, Last Name, Email, Phone, preferred contact
 * method, description, Submit. Submission is a no-op (console.info only).
 *
 * Imperative API:
 *   await HandRaiseModal.open({ productName, featureName, sku });
 */
export default class HandRaiseModal extends LightningModal {
    @api productName;
    @api featureName;
    @api sku;

    firstName = '';
    lastName = '';
    email = '';
    phone = '';
    preferredContact = 'email';
    description = '';

    contactMethodOptions = [
        { label: 'Email', value: 'email' },
        { label: 'Phone', value: 'phone' },
        { label: 'Either', value: 'either' },
    ];

    get title() {
        return this.productName
            ? `Contact us about ${this.productName}`
            : 'Contact us';
    }

    get subtitle() {
        return this.featureName
            ? `We'll reach out about ${this.featureName}. A specialist will follow up within 1 business day.`
            : "We'll reach out within 1 business day.";
    }

    handleFirstName(event) { this.firstName = event.target.value; }
    handleLastName(event) { this.lastName = event.target.value; }
    handleEmail(event) { this.email = event.target.value; }
    handlePhone(event) { this.phone = event.target.value; }
    handlePreferred(event) { this.preferredContact = event.detail.value; }
    handleDescription(event) { this.description = event.target.value; }

    handleCancel() {
        this.close({ submitted: false });
    }

    handleSubmit() {
        // Prototype only — log the payload instead of firing a real API call.
        // eslint-disable-next-line no-console
        console.info('[handRaiseModal] submit', {
            productName: this.productName,
            featureName: this.featureName,
            sku: this.sku,
            firstName: this.firstName,
            lastName: this.lastName,
            email: this.email,
            phone: this.phone,
            preferredContact: this.preferredContact,
            description: this.description,
        });
        this.close({ submitted: true });
    }
}
