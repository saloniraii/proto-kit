import { LightningElement } from 'lwc';
import { navigate, getCurrentRoute } from '../../../router';

export default class NbfReview extends LightningElement {
    get userId() {
        return getCurrentRoute()?.params?.id ?? '42';
    }

    handleBack() {
        navigate(`/users/${this.userId}/nbf/payment`);
    }

    handlePlaceOrder() {
        navigate(`/users/${this.userId}/nbf/confirmation`);
    }
}
