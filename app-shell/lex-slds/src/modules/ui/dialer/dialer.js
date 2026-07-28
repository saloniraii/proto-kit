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

const STATUS_OPTIONS = [
    { value: 'available', label: 'Available', dotClass: 'dialer__status-dot dialer__status-dot--available' },
    { value: 'busy', label: 'Busy', dotClass: 'dialer__status-dot dialer__status-dot--busy' },
    { value: 'away', label: 'Away', dotClass: 'dialer__status-dot dialer__status-dot--away' },
    { value: 'offline', label: 'Offline', dotClass: 'dialer__status-dot dialer__status-dot--offline' },
];

const TABS = [
    { key: 'dialpad', label: 'Dialpad', icon: 'utility:apps' },
    { key: 'contacts', label: 'Contacts', icon: 'utility:identity' },
    { key: 'ongoing', label: 'Ongoing', icon: 'utility:call' },
    { key: 'recent', label: 'Recent', icon: 'utility:clock' },
    { key: 'voicemail', label: 'Voicemail', icon: 'utility:voicemail_drop' },
];

// "Best Widgets Inc." is a placeholder team/line name — the mock caller-ID
// numbers below aren't tied to any real Work Mode data, just plausible
// stand-ins for the "My Caller ID" picker shown in the reference design.
const CALLER_IDS = [
    { value: 'main', label: '+1 (415) 555-0100', sub: 'Best Widgets Inc.' },
    { value: 'direct', label: '+1 (415) 555-0134', sub: 'Direct Line' },
    { value: 'local', label: '+1 (512) 555-0177', sub: 'Local Presence' },
];

// "type" drives both the icon (incoming_call/outbound_call/missed_call) and
// its color in callHistory below — outbound/inbound/missed, matching the
// reference's blue-outgoing/green-incoming/red-missed call-direction icons.
const MOCK_HISTORY = [
    { id: 'h1', name: 'Sarah Chen', number: '+1 (415) 555-0192', time: '2h ago', type: 'outbound' },
    { id: 'h2', name: 'Marcus Okafor', number: '+1 (312) 555-0847', time: '4h ago', type: 'missed' },
    { id: 'h3', name: 'Keli Chance', number: '+1 (650) 555-0234', time: 'Yesterday', type: 'inbound' },
    { id: 'h4', name: 'Loren Mark', number: '+1 (512) 555-0018', time: 'Yesterday', type: 'outbound' },
    { id: 'h5', name: 'Darla Rio', number: '+1 (720) 555-0391', time: 'Mon', type: 'missed' },
];

const HISTORY_TYPE_ICON = {
    outbound: 'utility:outbound_call',
    inbound: 'utility:incoming_call',
    missed: 'utility:missed_call',
};

// Mock contact list shown in the Contacts tab and for the "New Call during
// active call" picker — lets the rep quickly add a known contact to the
// conference instead of manually dialing every time.
const MOCK_CONTACTS = [
    { id: 'c1', name: 'Priya Nadella', number: '+1 (415) 555-0823', title: 'VP Sales', company: 'Acme Corp' },
    { id: 'c2', name: 'Sarah Chen', number: '+1 (415) 555-0192', title: 'Director', company: 'Best Widgets' },
    { id: 'c3', name: 'Marcus Okafor', number: '+1 (312) 555-0847', title: 'CEO', company: 'Global Tech' },
    { id: 'c4', name: 'Keli Chance', number: '+1 (650) 555-0234', title: 'Account Executive', company: 'Salesforce' },
    { id: 'c5', name: 'Loren Mark', number: '+1 (512) 555-0018', title: 'Sales Manager', company: 'CloudCo' },
    { id: 'c6', name: 'Orion Chiu', number: '+1 (415) 555-0148', title: 'VP Enterprise Sales', company: 'TechStart Inc' },
    { id: 'c7', name: 'Darla Rio', number: '+1 (720) 555-0391', title: 'Director of Sales', company: 'MountainSoft' },
    { id: 'c8', name: 'Alex Webster', number: '+1 (415) 555-0100', title: 'Sales Rep', company: 'Best Widgets Inc.' },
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
            this.activeTab = 'dialpad';
            this.showPostCallPanel = false;
        }
    }

    _dialRequest = null;
    /** Dialpad pre-fills with a mock queued-up contact (Orion Chiu — the same
     * mock contact used elsewhere in Work Mode) rather than starting empty,
     * so the pre-call header + phone number field both show real-looking
     * content by default, matching the reference screenshot's populated
     * "ready to dial" state. */
    _dialContactName = 'Orion Chiu';

    activeTab = 'dialpad';
    phoneNumber = '+1 (415) 555-0148';
    isCallActive = false;
    isSettingsOpen = false;

    // ---- My Caller ID picker (shown above the dial pad) ----
    activeCallerId = 'main';
    isCallerIdMenuOpen = false;

    // ---- Active status (header presence picker) ----
    // "Alex Webster" is the same mock logged-in rep used elsewhere in Work
    // Mode (e.g. outbound email/SMS "from" fields) — surfaced here by first
    // name only, replacing the generic "Phone" header label.
    sellerFirstName = 'Alex';
    activeStatus = 'available';
    isStatusMenuOpen = false;

    isVoicemailDropped = false;
    selectedVoicemailId = null;
    isVmDropMenuOpen = false;
    newVoicemailName = '';

    // ---- Conference call / multi-participant state ----
    /** Array of { id, name, number, seconds, isOnHold } objects — grows when
     * "New Call" + "Merge" are pressed. When participants.length > 1, the
     * single call header is replaced by a scrollable participant list. Each
     * participant can be individually held/resumed/transferred/removed. */
    @track participants = [];
    /** True once the rep presses "New Call" while already on an active call —
     * enables the "Merge" button and preps the dialer for a second number. */
    isNewCallPending = false;
    /** When true, shows a contact-list picker instead of the keypad when the
     * rep presses "New Call" during an active call. */
    showNewCallContactList = false;
    /** Tracks whether multiple calls have been merged into a conference. When
     * false, multiple participants exist as separate calls (one active, others
     * on hold). When true, all participants are in a live conference. */
    isMerged = false;

    // ---- Active-call controls (Mute / Transfer / Record / Hold / Voicemail
    // Drop / New Call / Notes / Merge / Keypad) ----
    isMuted = false;
    isOnHold = false;
    /** Recording starts automatically once a call connects; the call-bar
     * button lets the rep stop (and resume) it. */
    isRecording = true;
    /** Keypad grid is hidden by default once a call connects (matches the
     * reference live-call layout) — the Keypad button toggles it back on
     * for DTMF entry (IVR menus etc.) without cluttering the controls view. */
    isCallKeypadVisible = false;
    /** Notes panel (Disposition + Notes) is hidden by default, opened via the
     * Notes button in the secondary control grid; mutually exclusive with
     * the keypad grid since both share the same space below the call bar. */
    isNotesOpen = false;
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

    // ---- Active status (header presence picker) ----
    get activeStatusOption() {
        return STATUS_OPTIONS.find((s) => s.value === this.activeStatus) || STATUS_OPTIONS[0];
    }

    get activeStatusLabel() {
        return this.activeStatusOption.label;
    }

    get activeStatusDotClass() {
        return this.activeStatusOption.dotClass;
    }

    get statusMenuOptions() {
        return STATUS_OPTIONS.map((s) => ({
            ...s,
            itemClass: `dialer__status-menu-item${s.value === this.activeStatus ? ' dialer__status-menu-item--active' : ''}`,
        }));
    }

    get statusToggleClass() {
        return `dialer__status-toggle${this.isStatusMenuOpen ? ' dialer__status-toggle--open' : ''}`;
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
        return MOCK_HISTORY.map((call) => ({
            ...call,
            icon: HISTORY_TYPE_ICON[call.type],
            iconClass: `dialer__history-icon dialer__history-icon--${call.type}`,
        }));
    }

    get newCallContacts() {
        return MOCK_CONTACTS;
    }

    get contactList() {
        return MOCK_CONTACTS.map((c) => ({
            ...c,
            initials: c.name.split(' ').map(n => n[0]).join(''),
            titleLine: c.company ? `${c.title} • ${c.company}` : c.title,
        }));
    }

    get isKeypadActive() {
        return this.activeTab === 'dialpad';
    }

    // ---- Active-call controls ----
    get muteLabel() {
        return this.isMuted ? 'Unmute' : 'Mute';
    }

    get muteIcon() {
        return this.isMuted ? 'utility:unmuted' : 'utility:muted';
    }

    get muteBtnClass() {
        return `dialer__callbar-icon-btn${this.isMuted ? ' dialer__callbar-icon-btn--active' : ''}`;
    }

    get holdLabel() {
        return this.isOnHold ? 'Resume' : 'Hold';
    }

    get holdIcon() {
        return this.isOnHold ? 'utility:play' : 'utility:pause';
    }

    get holdBtnClass() {
        return `dialer__callbar-icon-btn${this.isOnHold ? ' dialer__callbar-icon-btn--active' : ''}`;
    }

    get recordLabel() {
        return this.isRecording ? 'Stop Recording' : 'Start Recording';
    }

    get recordIcon() {
        return this.isRecording ? 'utility:stop' : 'utility:record';
    }

    get recordBtnClass() {
        return `dialer__callbar-icon-btn${this.isRecording ? ' dialer__callbar-icon-btn--recording' : ''}`;
    }

    get vmDropIconBtnClass() {
        return `dialer__callbar-icon-btn${this.isVoicemailDropped ? ' dialer__callbar-icon-btn--active' : ''}${this.isVmDropMenuOpen ? ' dialer__callbar-icon-btn--open' : ''}`;
    }

    get callKeypadBtnClass() {
        return `dialer__ctrl-btn${this.isCallKeypadVisible ? ' dialer__ctrl-btn--active' : ''}`;
    }

    get callKeypadLabel() {
        return this.isCallKeypadVisible ? 'Hide Keypad' : 'Keypad';
    }

    get notesBtnClass() {
        return `dialer__ctrl-btn${this.isNotesOpen ? ' dialer__ctrl-btn--active' : ''}`;
    }

    get notesBtnLabel() {
        return this.isNotesOpen ? 'Hide Notes' : 'Notes';
    }

    // ---- Voicemail Drop menu (active call only) ----
    get vmDropLabel() {
        return this.isVoicemailDropped ? 'VM Sent' : 'Voicemail Drop';
    }

    get vmDropIcon() {
        return this.isVoicemailDropped ? 'utility:check' : 'utility:voicemail_drop_alt';
    }

    get vmDropMenuOptions() {
        return this.voicemailOptions.map((vm) => ({
            ...vm,
            itemClass: `dialer__vmdrop-menu-item${vm.isSelected ? ' dialer__vmdrop-menu-item--active' : ''}`,
        }));
    }

    // ---- Tab strip (Dialpad / Contacts / Ongoing / Recent / Voicemail) ----
    get tabOptions() {
        return TABS.map((t) => ({
            ...t,
            tabClass: `dialer__tab${this.activeTab === t.key ? ' dialer__tab--active' : ''}`,
            isSelected: this.activeTab === t.key,
        }));
    }

    get isContactsActive() {
        return this.activeTab === 'contacts';
    }

    get isOngoingActive() {
        return this.activeTab === 'ongoing';
    }

    get isVoicemailTabActive() {
        return this.activeTab === 'voicemail';
    }

    /** The Ongoing tab is where a live call actually lives (timer, controls,
     * end call, etc.) — this flag picks between that live view and the
     * "No ongoing calls" empty state on the same tab. */
    get showOngoingCall() {
        return this.isOngoingActive && this.isCallActive;
    }

    get showOngoingEmpty() {
        return this.isOngoingActive && !this.isCallActive;
    }

    // ---- My Caller ID picker ----
    get callerIdOptions() {
        return CALLER_IDS.map((c) => ({
            ...c,
            itemClass: `dialer__callerid-menu-item${c.value === this.activeCallerId ? ' dialer__callerid-menu-item--active' : ''}`,
            checkClass: `dialer__callerid-check${c.value === this.activeCallerId ? '' : ' dialer__callerid-check--hidden'}`,
        }));
    }

    get activeCallerIdOption() {
        return CALLER_IDS.find((c) => c.value === this.activeCallerId) || CALLER_IDS[0];
    }

    get activeCallerIdLabel() {
        return this.activeCallerIdOption.label;
    }

    get activeCallerIdSub() {
        return this.activeCallerIdOption.sub;
    }

    get callerIdToggleClass() {
        return `dialer__callerid-toggle${this.isCallerIdMenuOpen ? ' dialer__callerid-toggle--open' : ''}`;
    }

    /** Ongoing-tab call header — contact name, shown big/bold as the primary
     * identity line. With no name on file (e.g. dialing a manually-typed
     * number with no matching record), fall back to a mock contact name
     * rather than a generic "Call in progress" label, so the live-call
     * header always reads like a real in-progress call. */
    get callHeaderLabel() {
        return this._dialContactName || 'Orion Chiu';
    }

    /** The raw dialed number, shown as a small muted line above the contact
     * name — reinstated per design feedback: the rep wants to see exactly
     * what number was dialed alongside who it belongs to, not just the name. */
    get callHeaderNumber() {
        return this.phoneNumber || '';
    }

    get hasCallHeaderNumber() {
        return !!this.callHeaderNumber;
    }

    get recordingStatusLabel() {
        return this.isRecording ? 'Recording' : 'Not recording';
    }

    get recordingStatusClass() {
        return `dialer__call-status-recording${this.isRecording ? ' dialer__call-status-recording--active' : ''}`;
    }

    get isCallHistoryActive() {
        return this.activeTab === 'recent';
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

    // ---- Conference / multi-participant getters ----

    /** True when 2+ participants are on the call — swaps the single call-info
     * card for a scrollable participant list. */
    get isConferenceCall() {
        return this.participants.length > 1;
    }

    /** Conference header label: "Conference Call (3)" when merged, or just the
     * count when separate calls exist. */
    get conferenceHeaderLabel() {
        const count = this.participants.length;
        if (this.isMerged) {
            return `Conference Call (${count})`;
        }
        return `${count} Calls`;
    }

    /** Conference status indicator — shows "Merged" badge when all calls are
     * in a live conference, nothing when they're still separate. */
    get conferenceStatusLabel() {
        return this.isMerged ? 'Merged' : '';
    }

    get showConferenceStatus() {
        return this.isMerged;
    }

    /** Processed participant list for the template — each gets its own mini
     * card with name, number/duration, hold/transfer/remove buttons. */
    get participantCards() {
        return this.participants.map((p) => {
            const m = String(Math.floor(p.seconds / 60)).padStart(2, '0');
            const s = String(p.seconds % 60).padStart(2, '0');
            // Always use pause icon; the active state (blue filled) shows they're on hold
            const holdIcon = 'utility:pause';
            const holdLabel = p.isOnHold ? 'Resume' : 'Hold';
            return {
                ...p,
                timerDisplay: `${m}:${s}`,
                subtitle: p.number || `${m}:${s}`,
                cardClass: `dialer__participant-card${p.isOnHold ? ' dialer__participant-card--on-hold' : ''}`,
                holdIcon,
                holdLabel,
                holdBtnClass: `dialer__participant-action${p.isOnHold ? ' dialer__participant-action--active' : ''}`,
                showHoldTag: p.isOnHold,
                holdTagLabel: 'On Hold',
            };
        });
    }

    /** Merge/Call button label — shows "Call" when pending a new call with a
     * number typed in, "Merge" when there are 2+ separate participants ready
     * to merge into a conference. */
    get mergeOrCallLabel() {
        if (this.isNewCallPending && this.phoneNumber) {
            return 'Call';
        }
        return 'Merge';
    }

    /** Merge/Call button icon. */
    get mergeOrCallIcon() {
        if (this.isNewCallPending && this.phoneNumber) {
            return 'utility:call';
        }
        return 'utility:merge';
    }

    /** Merge/Call button is enabled when:
     * 1. In "New Call" mode with a number typed (to start the second call), OR
     * 2. There are 2+ participants who haven't been merged yet. */
    get isMergeOrCallEnabled() {
        // Case 1: New call pending with a number typed
        if (this.isNewCallPending && this.phoneNumber) {
            return true;
        }
        // Case 2: Multiple participants not yet merged
        return this.participants.length >= 2 && !this.isMerged;
    }

    get isMergeDisabled() {
        return !this.isMergeOrCallEnabled;
    }

    get mergeBtnClass() {
        return `dialer__ctrl-btn${this.isMergeOrCallEnabled ? '' : ' dialer__ctrl-btn--disabled'}`;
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

    get isPhoneNumberEmpty() {
        return !this.phoneNumber;
    }

    handleBackspace() {
        this.phoneNumber = (this.phoneNumber || '').slice(0, -1);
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
        // The live call lives on the Ongoing tab, not the Dialpad tab — jump
        // there the moment a call connects so the timer/controls are what
        // the rep sees next, matching where real softphones surface an
        // in-progress call.
        this.activeTab = 'ongoing';
        this.isVoicemailDropped = false;
        this.isVmDropMenuOpen = false;
        this.isMuted = false;
        this.isOnHold = false;
        this.isRecording = true;
        this.isCallKeypadVisible = false;
        this.isNotesOpen = false;
        this.callSeconds = 0;
        // Starting a fresh call clears any lingering summary from the last one.
        this.showPostCallPanel = false;
        this.selectedDisposition = null;
        this.dialerNotes = '';
        // Initialize participants array with the first participant (the
        // currently-dialed contact) — this becomes the basis for conference
        // mode once "New Call" + "Merge" are pressed.
        this.participants = [{
            id: 'p1',
            name: this._dialContactName || 'Orion Chiu',
            number: this.phoneNumber,
            seconds: 0,
            isOnHold: false,
        }];
        this.isNewCallPending = false;
        this._callInterval = setInterval(() => {
            this.callSeconds = this.callSeconds + 1;
            // Update each participant's individual timer
            this.participants = this.participants.map((p) => ({
                ...p,
                seconds: p.seconds + 1,
            }));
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
        this.activeTab = 'dialpad';
        this.isVoicemailDropped = false;
        this.selectedVoicemailId = null;
        this.participants = [];
        this.isNewCallPending = false;
        this.isMerged = false;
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

    // ---- Active-call controls ----
    handleToggleMute() {
        this.isMuted = !this.isMuted;
    }

    handleToggleHold() {
        this.isOnHold = !this.isOnHold;
    }

    handleToggleRecording() {
        this.isRecording = !this.isRecording;
    }

    /** "New Call" while already on an active call — in a real softphone this
     * would put the first call on hold and open a fresh dial surface for a
     * second leg. Here we show a contact-list picker first (with a "Use Keypad"
     * option) before dropping to the manual-dial keypad, so the rep can quickly
     * add a known contact instead of typing every number. */
    handleNewCall() {
        if (!this.isCallActive) {
            // Not on a call yet — just clear the input (original pre-call behavior).
            this.phoneNumber = '';
            this._dialContactName = '';
            return;
        }
        // On an active call — show the contact list picker first.
        this.isNewCallPending = true;
        this.showNewCallContactList = true;
        this.phoneNumber = '';
        this._dialContactName = '';
        this.isCallKeypadVisible = false;
        this.isNotesOpen = false;
    }

    /** "Use Keypad" link in the contact-list view — switches to the manual-dial
     * keypad instead of picking from the contact list. User will type a number
     * and then press the Merge button (which becomes a "Call" button) to start
     * the second call. */
    handleUseKeypad() {
        this.showNewCallContactList = false;
        this.isCallKeypadVisible = true;
        // Keep isNewCallPending true so the Merge/Call button works
    }

    /** Start a new call from the keypad during an active call — puts the
     * current caller(s) on hold and adds the newly-dialed participant. */
    handleStartSecondCall() {
        if (!this.phoneNumber) return;

        // Put the current caller(s) on hold before starting the new call
        this.participants = this.participants.map((p) => ({ ...p, isOnHold: true }));

        // Add the new caller as a separate participant (not merged yet)
        this.participants = [
            ...this.participants,
            {
                id: `p${this.participants.length + 1}`,
                name: this._dialContactName || 'Unknown',
                number: this.phoneNumber,
                seconds: 0,
                isOnHold: false, // This new call is active
            },
        ];

        this.isNewCallPending = false;
        this.phoneNumber = '';
        this._dialContactName = '';
        this.isCallKeypadVisible = false;
    }

    /** Clicking a contact in the "New Call" picker — starts a new separate
     * call, putting the first caller on hold automatically. The rep can then
     * explicitly press Merge to bring both callers into a conference. */
    handleSelectNewCallContact(event) {
        const id = event.currentTarget.dataset.id;
        const contact = MOCK_CONTACTS.find((c) => c.id === id);
        if (!contact) return;

        this.phoneNumber = contact.number;
        this._dialContactName = contact.name;
        this.showNewCallContactList = false;

        // Put the current caller(s) on hold before starting the new call
        this.participants = this.participants.map((p) => ({ ...p, isOnHold: true }));

        // Add the new caller as a separate participant (not merged yet)
        this.participants = [
            ...this.participants,
            {
                id: `p${this.participants.length + 1}`,
                name: contact.name,
                number: contact.number,
                seconds: 0,
                isOnHold: false, // This new call is active
            },
        ];

        this.isNewCallPending = false;
        this.phoneNumber = '';
        this._dialContactName = '';
        this.isCallKeypadVisible = false;
    }

    /** Merge/Call button handler — either starts a new second call (when in
     * "New Call" mode with a number typed) or merges existing separate calls
     * into a live conference. */
    handleMerge() {
        // Case 1: Start the second call from keypad
        if (this.isNewCallPending && this.phoneNumber) {
            this.handleStartSecondCall();
            return;
        }

        // Case 2: Merge existing separate calls into conference
        if (this.participants.length < 2) return;

        // Take everyone off hold — they're all in the conference now
        this.participants = this.participants.map((p) => ({ ...p, isOnHold: false }));
        this.isMerged = true;
        this.isNewCallPending = false;
    }

    /** Toggle hold for a specific participant — lets the rep put one person
     * on hold while keeping the conversation going with others. */
    handleToggleParticipantHold(event) {
        const id = event.currentTarget.dataset.id;
        this.participants = this.participants.map((p) =>
            p.id === id ? { ...p, isOnHold: !p.isOnHold } : p
        );
    }

    /** Transfer a specific participant — in a real softphone this would open
     * a target-picker and transfer just this one leg. Here it's a no-op stub
     * that logs the intent; a full implementation would wire up the same
     * transfer-target UI the global Transfer button uses. */
    handleTransferParticipant(event) {
        const id = event.currentTarget.dataset.id;
        // eslint-disable-next-line no-console
        console.log(`[Dialer] Transfer participant ${id} (prototype stub)`);
        // In a real implementation: show a contact/number picker modal, then
        // remove this participant from the array once the transfer completes.
    }

    /** Remove a participant from the conference (the × button on each
     * participant card). */
    handleRemoveParticipant(event) {
        const id = event.currentTarget.dataset.id;
        this.participants = this.participants.filter((p) => p.id !== id);

        // If we're down to 1 participant after removing someone, drop back out
        // of conference mode (the UI will revert to the single call-info card).
        if (this.participants.length === 0) {
            // No participants left — end the call entirely.
            this._endCall();
        }
    }

    /** Prototype stub — no real transfer target picker is modeled here. */
    // eslint-disable-next-line class-methods-use-this
    handleTransfer() {
        // Intentionally a no-op placeholder; matches the reference's button
        // set without wiring up full transfer-target selection.
    }

    handleToggleCallKeypad() {
        this.isCallKeypadVisible = !this.isCallKeypadVisible;
        if (this.isCallKeypadVisible) {
            this.isNotesOpen = false;
        }
    }

    /** Opens the in-call Notes panel (Disposition + Notes) below the call
     * bar — lets the rep start logging the outcome/notes mid-call instead of
     * only after it ends. Mutually exclusive with the keypad grid. */
    handleToggleNotes() {
        this.isNotesOpen = !this.isNotesOpen;
        if (this.isNotesOpen) {
            this.isCallKeypadVisible = false;
        }
    }

    handleToggleVmDropMenu(event) {
        event.stopPropagation();
        if (this.isVoicemailDropped) return;
        this.isVmDropMenuOpen = !this.isVmDropMenuOpen;
    }

    handleVmDropMenuBlur() {
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this.isVmDropMenuOpen = false;
        }, 120);
    }

    handleDropVoicemail(event) {
        const id = event.currentTarget.dataset.id;
        this.selectedVoicemailId = id;
        this.isVoicemailDropped = true;
        this.isVmDropMenuOpen = false;
    }

    /** Click a contact from the Contacts tab to pre-fill the dialer and jump
     * to the Dialpad view, ready to press Call. */
    handleCallContact(event) {
        const id = event.currentTarget.dataset.id;
        const contact = MOCK_CONTACTS.find((c) => c.id === id);
        if (!contact) return;

        this.phoneNumber = contact.number;
        this._dialContactName = contact.name;
        this.activeTab = 'dialpad';
        this.showPostCallPanel = false;
    }

    /** Click a Recent call to pre-fill the dialer and jump to Dialpad. */
    handleCallFromHistory(event) {
        const id = event.currentTarget.dataset.id;
        const call = MOCK_HISTORY.find((h) => h.id === id);
        if (!call) return;

        this.phoneNumber = call.number;
        this._dialContactName = call.name;
        this.activeTab = 'dialpad';
        this.showPostCallPanel = false;
    }

    handleOpenSettings() {
        this.isSettingsOpen = true;
    }

    handleToggleStatusMenu(event) {
        event.stopPropagation();
        this.isStatusMenuOpen = !this.isStatusMenuOpen;
    }

    handleSelectStatus(event) {
        event.stopPropagation();
        this.activeStatus = event.currentTarget.dataset.value;
        this.isStatusMenuOpen = false;
    }

    handleStatusMenuBlur() {
        // Slight delay so a click on a menu item registers before we close it.
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this.isStatusMenuOpen = false;
        }, 120);
    }

    handleToggleCallerIdMenu(event) {
        event.stopPropagation();
        this.isCallerIdMenuOpen = !this.isCallerIdMenuOpen;
    }

    handleSelectCallerId(event) {
        event.stopPropagation();
        this.activeCallerId = event.currentTarget.dataset.value;
        this.isCallerIdMenuOpen = false;
    }

    handleCallerIdMenuBlur() {
        // Slight delay so a click on a menu item registers before we close it.
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this.isCallerIdMenuOpen = false;
        }, 120);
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
