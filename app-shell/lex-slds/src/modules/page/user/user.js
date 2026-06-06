import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';

export default class User extends LightningElement {
    get route() {
        return getCurrentRoute();
    }

    get userId() {
        return this.route?.params?.id ?? '—';
    }

    handleUpgrade() {
        navigate(`/users/${this.userId}/nbf`);
    }
}
