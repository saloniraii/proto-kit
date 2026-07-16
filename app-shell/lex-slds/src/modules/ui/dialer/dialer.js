import { LightningElement, api, track } from 'lwc';

const KEYPAD_ROWS = [
    { id: 'r1', keys: [{ digit: '1', letters: '' }, { digit: '2', letters: 'ABC' }, { digit: '3', letters: 'DEF' }] },
    { id: 'r2', keys: [{ digit: '4', letters: 'GHI' }, { digit: '5', letters: 'JKL' }, { digit: '6', letters: 'MNO' }] },
    { id: 'r3', keys: [{ digit: '7', letters: 'PQRS' }, { digit: '8', letters: 'TUV' }, { digit: '9', letters: 'WXYZ' }] },
    { id: 'r4', keys: [{ digit: '*', letters: '' }, { digit: '0', letters: '' }, { digit: '#', letters: '' }] },
];

const DISPOSITIONS = [
    { value: 'connected', label: 'Connected' },
    { value: 'leftVoicemail', label: 'Left VM' },
    { value: 'noAnswer', label: 'No Answer' },
    { value: 'gatekeeper', label: 'Gatekeeper' },
];

const MOCK_HISTORY = [
    { id: 'h1', name: 'Sarah Chen', number: '+1 (415) 555-0192', time: '2h ago', dotClass: 'dialer__history-dot dialer__history-dot--outbound' },
    { id: 'h2', name: 'Marcus Okafor', number: '+1 (312) 555-0847', time: '4h ago', dotClass: 'dialer__history-dot dialer__history-dot--missed' },
    { id: 'h3', name: 'Keli Chance', number: '+1 (650) 555-0234', time: 'Yesterday', dotClass: 'dialer__history-dot dialer__history-dot--inbound' },
    { id: 'h4', name: 'Loren Mark', number: '+1 (512) 555-0018', time: 'Yesterday', dotClass: 'dialer__history-dot dialer__history-dot--outbound' },
    { id: 'h5', name: 'Darla Rio', number: '+1 (720) 555-0391', time: 'Mon', dotClass: 'dialer__history-dot dialer__history-dot--missed' },
];

export default class Dialer extends LightningElement {
    @api isOpen = false;

    /**
     * Set by the app shell whenever a "dial" request bubbles up from a
     * record page (e.g. clicking a lead/contact's phone field). Each
     * request is a fresh { phone, name, ts } object so the setter always
     * fires — pre-fills the keypad input but does NOT auto-start the call;
     * the user still presses Call.
     */
    @api
    get dialRequest() {
        return this._dialRequest;
    }
    set dialRequest(value) {
        this._dialRequest = value;
        if (value?.phone) {
            this.phoneNumber = value.phone;
            this._dialContactName = value.name || '';
            this.activeTab = 'keypad';
            this.showPostCallPanel = false;
        }
    }

    _dialRequest = null;
    _dialContactName = '';

    activeTab = 'keypad';
    phoneNumber = '';
    isCallActive = false;
    isSettingsOpen = false;
    isVoicemailDropped = false;
    selectedVoicemailId = null;
    newVoicemailName = '';
    showAddSuccess = false;
    callSeconds = 0;
    settingsSection = 'voicemail';
    personalGreetingScript = '';
    isAddFormVisible = false;

    // ---- North-star-inspired call controls / outcome logging ----
    selectedDisposition = null;
    dialerNotes = '';
    isAutoLogEnabled = true;
    /** True once a call ends, until the user dismisses the post-call summary or starts dialing again. */
    showPostCallPanel = false;
    lastCallSeconds = 0;

    @track voicemails = [
        { id: 'vm1', name: 'Standard Voicemail', duration: '0:15', isDefault: true },
        { id: 'vm2', name: 'Follow-up Pitch', duration: '0:22', isDefault: false },
        { id: 'vm3', name: 'Quick Check-in', duration: '0:12', isDefault: false },
    ];

    _vmIdCounter = 4;
    _callInterval = null;
    _successTimeout = null;

    get keypadRows() {
        return KEYPAD_ROWS;
    }

    get dispositionOptions() {
        return DISPOSITIONS.map((d) => ({
            ...d,
            pillClass: `dialer__outcome-pill${this.selectedDisposition === d.value ? ' dialer__outcome-pill--active' : ''}`,
        }));
    }

    get callStatusLabel() {
        return this.isCallActive ? 'On call' : 'Ready to dial';
    }

    get lastCallDuration() {
        const m = String(Math.floor(this.lastCallSeconds / 60)).padStart(2, '0');
        const s = String(this.lastCallSeconds % 60).padStart(2, '0');
        return `${m}:${s}`;
    }

    get callHistory() {
        return MOCK_HISTORY;
    }

    get isKeypadActive() {
        return this.activeTab === 'keypad';
    }

    get hasDialContactName() {
        return !!this._dialContactName;
    }

    get dialContactName() {
        return this._dialContactName;
    }

    /** Combined call-header (name/number + live timer) shows whenever there's
     * something to dial or a call in progress — i.e. any time the keypad
     * input has content or a contact was pre-filled. */
    get showCallHeader() {
        return this.isCallActive || this.hasDialContactName || !!this.phoneNumber;
    }

    get callHeaderLabel() {
        return this._dialContactName || this.phoneNumber || 'Ready to dial';
    }

    get isCallHistoryActive() {
        return this.activeTab === 'callHistory';
    }

    get isMonitorActive() {
        return this.activeTab === 'monitor';
    }

    get tabClassCallHistory() {
        return `dialer__tab${this.activeTab === 'callHistory' ? ' dialer__tab--active' : ''}`;
    }

    get tabClassKeypad() {
        return `dialer__tab${this.activeTab === 'keypad' ? ' dialer__tab--active' : ''}`;
    }

    get tabClassMonitor() {
        return `dialer__tab${this.activeTab === 'monitor' ? ' dialer__tab--active' : ''}`;
    }

    get defaultVoicemail() {
        return this.voicemails.find((v) => v.isDefault);
    }

    get defaultVoicemailName() {
        return this.defaultVoicemail?.name ?? '';
    }

    get resolvedSelectedId() {
        return this.selectedVoicemailId ?? this.defaultVoicemail?.id ?? null;
    }

    get voicemailOptions() {
        const selectedId = this.resolvedSelectedId;
        return this.voicemails.map((vm) => ({
            id: vm.id,
            label: `${vm.name} (${vm.duration})`,
            isSelected: vm.id === selectedId,
        }));
    }

    get hasVoicemails() {
        return this.voicemails.length > 0;
    }

    get processedVoicemails() {
        return this.voicemails.map((vm) => ({
            ...vm,
            rowClass: `vm-modal__vm-row${vm.isDefault ? ' vm-modal__vm-row--default' : ''}`,
        }));
    }

    get callTimer() {
        const m = String(Math.floor(this.callSeconds / 60)).padStart(2, '0');
        const s = String(this.callSeconds % 60).padStart(2, '0');
        return `${m}:${s}`;
    }

    get isAddDisabled() {
        return !this.newVoicemailName.trim();
    }

    get isDialerSection() {
        return this.settingsSection === 'dialer';
    }

    get isVoicemailSection() {
        return this.settingsSection === 'voicemail';
    }

    get navClassDialer() {
        return `vm-modal__nav-item${this.settingsSection === 'dialer' ? ' vm-modal__nav-item--active' : ''}`;
    }

    get navClassVoicemail() {
        return `vm-modal__nav-item${this.settingsSection === 'voicemail' ? ' vm-modal__nav-item--active' : ''}`;
    }

    handleTabClick(event) {
        this.activeTab = event.currentTarget.dataset.tab;
    }

    handlePhoneInput(event) {
        this.phoneNumber = event.target.value;
        this._dialContactName = '';
        this.showPostCallPanel = false;
    }

    handleKeyPress(event) {
        this.phoneNumber = (this.phoneNumber || '') + event.currentTarget.dataset.digit;
        this._dialContactName = '';
        this.showPostCallPanel = false;
    }

    handleCallToggle() {
        if (this.isCallActive) {
            this._endCall();
        } else {
            this._startCall();
        }
    }

    _startCall() {
        this.isCallActive = true;
        this.isVoicemailDropped = false;
        this.callSeconds = 0;
        // Starting a fresh call clears any lingering summary from the last one.
        this.showPostCallPanel = false;
        this.selectedDisposition = null;
        this.dialerNotes = '';
        this._callInterval = setInterval(() => {
            this.callSeconds = this.callSeconds + 1;
        }, 1000);
        // The dialer is a sibling widget docked in the app shell, with no DOM
        // ancestry back to the Work Mode record view — a window-level event
        // is the simplest way to let it know a call actually started, so it
        // can flip its Conversation panel into the live/transcript state.
        // eslint-disable-next-line @lwc/lwc/no-window-custom-event
        window.dispatchEvent(new CustomEvent('vddialercallstart', {
            detail: { phone: this.phoneNumber, name: this._dialContactName },
        }));
    }

    _endCall() {
        this.isCallActive = false;
        this.isVoicemailDropped = false;
        this.selectedVoicemailId = null;
        if (this._callInterval) {
            clearInterval(this._callInterval);
            this._callInterval = null;
        }
        // Surface the Outcome/Notes summary now that the call has ended;
        // selectedDisposition/dialerNotes are preserved so the user can log them.
        const hadCall = this.callSeconds > 0;
        if (hadCall) {
            this.lastCallSeconds = this.callSeconds;
            this.showPostCallPanel = true;
        }
        this.callSeconds = 0;
        // The Log Call popup now stands on its own — close the dialer widget
        // itself so it isn't left open behind it.
        if (hadCall) {
            this.handleClose();
        }
    }

    /** Dismiss the post-call Outcome/Notes summary (e.g. after logging it). */
    handleFinishPostCall() {
        this.showPostCallPanel = false;
        this.selectedDisposition = null;
        this.dialerNotes = '';
    }

    handleSelectDisposition(event) {
        this.selectedDisposition = event.currentTarget.dataset.value;
    }

    handleNotesInput(event) {
        this.dialerNotes = event.target.value;
    }

    handleToggleAutoLog(event) {
        this.isAutoLogEnabled = event.target.checked;
    }

    handleVoicemailSelect(event) {
        this.selectedVoicemailId = event.target.value;
    }

    handleVoicemailDrop() {
        if (this.isVoicemailDropped) return;
        this.isVoicemailDropped = true;
    }

    handleOpenSettings() {
        this.isSettingsOpen = true;
    }

    handleNavSelect(event) {
        this.settingsSection = event.currentTarget.dataset.section;
    }

    handleGreetingInput(event) {
        this.personalGreetingScript = event.target.value;
    }

    handleToggleAddForm() {
        this.isAddFormVisible = !this.isAddFormVisible;
    }

    handleCloseSettings() {
        this.isSettingsOpen = false;
        this.newVoicemailName = '';
        this.showAddSuccess = false;
        this.isAddFormVisible = false;
        this.settingsSection = 'voicemail';
    }

    handleBackdropClick() {
        this.handleCloseSettings();
    }

    handleSetDefault(event) {
        const id = event.currentTarget.dataset.id;
        this.voicemails = this.voicemails.map((v) => ({ ...v, isDefault: v.id === id }));
    }

    handleDeleteVoicemail(event) {
        const id = event.currentTarget.dataset.id;
        const remaining = this.voicemails.filter((v) => v.id !== id);
        if (remaining.length > 0 && !remaining.some((v) => v.isDefault)) {
            remaining[0] = { ...remaining[0], isDefault: true };
        }
        this.voicemails = remaining;
    }

    handleNewNameInput(event) {
        this.newVoicemailName = event.target.value;
    }

    handleNameKeydown(event) {
        if (event.key === 'Enter' && !this.isAddDisabled) {
            this.handleAddVoicemail();
        }
    }

    handleAddVoicemail() {
        const name = this.newVoicemailName.trim();
        if (!name) return;
        const isFirst = this.voicemails.length === 0;
        this.voicemails = [
            ...this.voicemails,
            { id: `vm${this._vmIdCounter++}`, name, duration: '0:00', isDefault: isFirst },
        ];
        this.newVoicemailName = '';
        this.showAddSuccess = true;
        this._successTimeout = setTimeout(() => {
            this.showAddSuccess = false;
        }, 2500);
    }

    handleClose() {
        this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    }

    disconnectedCallback() {
        this._endCall();
        if (this._successTimeout) clearTimeout(this._successTimeout);
    }
}
