import LightningModal from 'lightning/modal';
import { api } from 'lwc';

/**
 * Snapshot modal — opened when the user clicks "View a Snapshot" on a
 * feature card. Opened imperatively via:
 *   SnapshotModal.open({ size: 'medium', label: 'View a Snapshot',
 *                        title, description })
 */
export default class SnapshotModal extends LightningModal {
    @api title = '';
    @api description = '';

    handleClose() {
        this.close();
    }
}
