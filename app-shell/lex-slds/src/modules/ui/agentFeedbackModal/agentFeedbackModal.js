import { api } from 'lwc';
import LightningModal from 'lightning/modal';

export default class AgentFeedbackModal extends LightningModal {
    @api agentResponse = '';

    isIncorrect = false;
    isMishandled = false;
    isOther = false;
    details = '';

    handleIncorrectChange(e)  { this.isIncorrect  = e.target.checked; }
    handleMishandledChange(e) { this.isMishandled = e.target.checked; }
    handleOtherChange(e)      { this.isOther      = e.target.checked; }
    handleDetailsChange(e)    { this.details      = e.target.value; }

    handleCancel() {
        this.close(null);
    }

    handleSubmit() {
        this.close({
            isIncorrect: this.isIncorrect,
            isMishandled: this.isMishandled,
            isOther: this.isOther,
            details: this.details
        });
    }
}
