import LightningModal from 'lightning/modal';
import FreshsalesNewConnectionModal from 'ui/freshsalesNewConnectionModal';

const TRIGGERS = [];

const ACTIONS = [
    { id: 'a1', label: 'createContact' },
    { id: 'a2', label: 'createDeal' },
    { id: 'a3', label: 'createTask' },
];

export default class FreshsalesConnectionModal extends LightningModal {
    triggers = TRIGGERS;
    actions = ACTIONS;

    triggerCount = 0;
    actionCount = 16;

    get hasTriggers() {
        return this.triggers.length > 0;
    }

    handleClose() {
        this.close({ action: 'close' });
    }

    async handleCreate() {
        this.close({ action: 'create' });
        await FreshsalesNewConnectionModal.open({
            size: 'medium',
            label: 'New Freshsales Connection',
        });
    }
}
