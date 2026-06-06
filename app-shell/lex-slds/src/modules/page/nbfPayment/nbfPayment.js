import { LightningElement } from 'lwc';
import { navigate, getCurrentRoute } from '../../../router';

export default class NbfPayment extends LightningElement {
    get userId() {
        return getCurrentRoute()?.params?.id ?? '42';
    }

    handleBack() {
        navigate(`/users/${this.userId}/nbf`);
    }

    handleNext() {
        navigate(`/users/${this.userId}/nbf/review`);
    }
}
