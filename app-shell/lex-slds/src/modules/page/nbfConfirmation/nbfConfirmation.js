import { LightningElement } from 'lwc';
import { navigate, getCurrentRoute } from '../../../router';

export default class NbfConfirmation extends LightningElement {
    get userId() {
        return getCurrentRoute()?.params?.id ?? '42';
    }

    handleDone() {
        navigate(`/users/${this.userId}`);
    }
}
