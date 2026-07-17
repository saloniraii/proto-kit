import { LightningElement, api, track } from 'lwc';

export default class SoftphoneWidget extends LightningElement {
    @api phone          = '';
    @api contactName    = '';
    @api callConnected  = false; // true when reopened during an active call

    /**
     * Set by the app shell whenever a "dial" request bubbles up from a
     * record page (e.g. clicking a lead/contact's phone field). Mirrors
     * ui/dialer's @api dialRequest convention exactly: each request is a
     * fresh { phone, name, ts } object so the setter always fires — even
     * if the widget is never torn down/remounted between dials — and
     * pre-fills the keypad input without auto-starting the call.
     */
    @api
    get dialRequest() {
        return this._dialRequest;
    }
    set dialRequest(value) {
        this._dialRequest = value;
        if (value?.phone) {
            this._typedInput = value.phone;
            this.contactName = value.name || '';
            // Leave no tab selected so the widget opens on the "Ready to
            // dial" pre-call view (number + green Dial button, no keypad
            // grid) — matching the reference's isPreCallReady default.
            // showDialerKeypad only renders the keypad once the rep
            // explicitly taps the Keypad tab (see handleDialerTabSelect).
            this.activeDialerTab = null;
        }
    }

    _dialRequest = null;

    // ── Call state ────────────────────────────────────────────────────────────
    @track _callState      = 'idle'; // idle | ringing | connected | ended
    @track _isMuted        = false;
    @track _isOnHold       = false;
    @track _isRecording    = false;
    @track _isCallExpanded = false; // compact pill vs full controls

    // ── Dialpad ───────────────────────────────────────────────────────────────
    // _typedInput holds digits the user has manually typed; phone prop holds pre-filled number
    @track _typedInput     = '';
    @track activeDialerTab = null;

    // ── Callfrom / local presence ─────────────────────────────────────────────
    @track activeCallerNumberValue = 'main';
    @track isCallFromOpen  = false;
    @track isLocalPresenceOn = false;
    @track _vmMenuOpen = false;
    @track _midCallLogOpen = false;
    @track _outcomeUserSelected = false;
    @track _autoLogEnabled = true; // true once rep picks an outcome mid-call

    voicemailOptions = [
        { id: 'vm1', name: 'Standard Voicemail',      duration: '0:28' },
        { id: 'vm2', name: 'Follow-up — No Answer',   duration: '0:35' },
        { id: 'vm3', name: 'Busy — Will Call Back',   duration: '0:22' },
    ];

    // ── Timer ─────────────────────────────────────────────────────────────────
    @track _timerSeconds = 0;
    _timerInterval = null;

    // ── Post-call log ─────────────────────────────────────────────────────────
    @track _dialerOutcome      = 'connected';
    @track _dialerLogCountdown = 10;
    @track _dialerAutoLogging  = false;
    _dialerNote   = '';
    _logInterval  = null;

    // ── Drag positioning ──────────────────────────────────────────────────────
    @track _dialerPosX = null;
    @track _dialerPosY = null;
    _dialerDragging    = false;
    _dialerDragStartX  = 0;
    _dialerDragStartY  = 0;
    _dialerPanelStartX = 0;
    _dialerPanelStartY = 0;
    _dialerMoveHandler = null;
    _dialerUpHandler   = null;

    _callerNumbers = [
        { value: 'main',   label: '(415) 555-0192', sub: 'Main · San Francisco', active: true  },
        { value: 'nyc',    label: '(212) 555-0147', sub: 'New York City',         active: false },
        { value: 'dallas', label: '(214) 555-0183', sub: 'Dallas',                active: false },
    ];

    _recentCalls = [
        { id: 'c1', name: 'Orion Chiu',    initials: 'OC', type: 'outbound', missed: false, duration: '4:12', time: '2:06 PM'   },
        { id: 'c2', name: 'Maria Torres',  initials: 'MT', type: 'inbound',  missed: false, duration: '1:18', time: '1:22 PM'   },
        { id: 'c3', name: 'Unknown',       initials: '?',  type: 'inbound',  missed: true,  duration: null,   time: '12:08 PM'  },
        { id: 'c4', name: 'Jacob Webster', initials: 'JW', type: 'outbound', missed: true,  duration: null,   time: '11:31 AM'  },
        { id: 'c5', name: 'Ava Bennett',   initials: 'AB', type: 'outbound', missed: false, duration: '7:44', time: '10:15 AM'  },
        { id: 'c6', name: 'Susan Chang',   initials: 'SC', type: 'inbound',  missed: false, duration: '2:55', time: 'Yesterday' },
    ];

    @track _vmInboxItems = [
        { id: 'vi1', name: 'Ava Bennett',    initials: 'AB', duration: '0:42', time: '2:31 PM',   unread: true  },
        { id: 'vi2', name: 'Jacob Webster',  initials: 'JW', duration: '1:04', time: '1:15 PM',   unread: true  },
        { id: 'vi3', name: 'Unknown Caller', initials: '?',  duration: '0:18', time: '11:52 AM',  unread: false },
        { id: 'vi4', name: 'Susan Chang',    initials: 'SC', duration: '0:55', time: 'Yesterday', unread: false },
    ];

    _logNotesSynced = false;

    renderedCallback() {
        // Imperatively populate post-call log notes from mid-call notes
        if (this._callState === 'ended' && !this._logNotesSynced && this._dialerNote) {
            const ta = this.template.querySelector('.vd-dialer-log__notes');
            if (ta) { ta.value = this._dialerNote; this._logNotesSynced = true; }
        }
        if (this._callState !== 'ended') this._logNotesSynced = false;
    }

    connectedCallback() {
        // Fresh @api phone (if set directly rather than via dialRequest) still
        // seeds the typed input on initial mount; subsequent dials while the
        // widget stays mounted are driven by the dialRequest setter above, not
        // this lifecycle hook — no cross-module store needed.
        if (this.phone) this._typedInput = this.phone;
        // Restore active call when widget is reopened mid-call
        if (this.callConnected) {
            this._callState     = 'connected';
            this._isCallExpanded = false; // compact view
            this._startTimer();
        }
    }

    // Number to display/dial — user-typed overrides the phone prop
    get displayNumber() { return this._typedInput || this.phone || ''; }

    disconnectedCallback() {
        this._stopTimer();
        this._clearLogCountdown();
        if (this._dialerMoveHandler) window.removeEventListener('mousemove', this._dialerMoveHandler);
        if (this._dialerUpHandler)   window.removeEventListener('mouseup',   this._dialerUpHandler);
    }

    // ── View state getters ────────────────────────────────────────────────────
    get showDialerLog()    { return this._callState === 'ended'; }
    get isCallLive()       { return this._callState === 'ringing' || this._callState === 'connected'; }
    get isCompactCall()    { return this.isCallLive && !this._isCallExpanded; }
    get isExpandedCall()   { return this.isCallLive && this._isCallExpanded; }
    get isCallConnected()  { return this._callState === 'connected'; }

    get showTopDragHandle()  { return !this.isCompactCall; }
    get isCallConnected()    { return this._callState === 'connected'; }
    get liveSubClass()       { return `vd-phone__sub${this._callState === 'ringing' ? ' vd-phone__sub_ringing' : ''}`; }

    get compactMuteClass() {
        return `vd-phone__compact-btn${this._isMuted  ? ' vd-phone__compact-active' : ''}`;
    }
    get compactHoldClass() {
        return `vd-phone__compact-btn${this._isOnHold ? ' vd-phone__compact-active' : ''}`;
    }

    // Pre-call ready: number available — header + Dial button always visible regardless of tab
    get isPreCallReady() {
        return this._callState === 'idle' && !!this.displayNumber;
    }

    // Idle keypad: no number — show number input + default keypad
    get isIdleKeypad() {
        return this._callState === 'idle' && !this.displayNumber;
    }

    get showDialerKeypad() {
        // During any live call or pre-call ready state: only show keypad when explicitly selected
        if (this.isCallLive || (this._callState === 'idle' && !!this.displayNumber)) {
            return this.activeDialerTab === 'keypad';
        }
        // Idle with no number: show keypad by default
        return !this.activeDialerTab || this.activeDialerTab === 'keypad';
    }
    get isDialerTabCalls()    { return this.activeDialerTab === 'calls'; }
    get isDialerTabVoicemail(){ return this.activeDialerTab === 'voicemail'; }

    get dialerTabKeypadClass() {
        return `vd-phone__tab-pill${this.activeDialerTab === 'keypad' ? ' vd-phone__tab-pill_active' : ''}`;
    }
    get dialerTabCallsClass()  { return `vd-phone__tab-pill${this.activeDialerTab === 'calls'    ? ' vd-phone__tab-pill_active' : ''}`; }
    get dialerTabVmClass()     { return `vd-phone__tab-pill${this.activeDialerTab === 'voicemail' ? ' vd-phone__tab-pill_active' : ''}`; }

    get dialerPositionStyle() {
        if (this._dialerPosX === null) return '';
        return `left:${this._dialerPosX}px;top:${this._dialerPosY}px;right:auto;bottom:auto;`;
    }

    // ── Live call display ─────────────────────────────────────────────────────
    get liveDisplayName() { return this.contactName || this.displayNumber || 'Unknown'; }
    get liveStatusLabel() {
        if (this._callState === 'ringing')   return 'Ringing…';
        if (this._callState === 'connected') return this._fmt(this._timerSeconds);
        return '';
    }

    // ── Call controls ─────────────────────────────────────────────────────────
    get muteLabel()  { return this._isMuted    ? 'Unmute' : 'Mute'; }
    get holdLabel()  { return this._isOnHold   ? 'Resume' : 'Hold'; }
    get recordLabel(){ return this._isRecording ? 'Stop Recording' : 'Record'; }
    get muteIcon()   { return this._isMuted    ? 'utility:unmuted' : 'utility:muted'; }
    get recordIcon() { return this._isRecording ? 'utility:stop'   : 'utility:record'; }

    get muteClass()   { return `vd-phone__ctrl-btn${this._isMuted     ? ' vd-phone__ctrl-btn_active' : ''}`; }
    get holdClass()   { return `vd-phone__ctrl-btn${this._isOnHold    ? ' vd-phone__ctrl-btn_active' : ''}`; }
    get recordClass() { return `vd-phone__ctrl-btn${this._isRecording ? ' vd-phone__ctrl-btn_recording' : ''}`; }

    // ── Callfrom ──────────────────────────────────────────────────────────────
    get activeCallerNumber() {
        return this._callerNumbers.find(n => n.value === this.activeCallerNumberValue)?.label || '';
    }
    get callerNumbers() {
        return this._callerNumbers.map(n => ({
            ...n,
            active:     n.value === this.activeCallerNumberValue,
            itemClass:  `vd-call-from__item${n.value === this.activeCallerNumberValue ? ' vd-call-from__item_active' : ''}`,
            checkClass: `vd-call-from__check${n.value === this.activeCallerNumberValue ? '' : ' vd-call-from__check_hidden'}`,
        }));
    }

    get localPresenceClass()      { return `vd-local-presence-btn ${this.isLocalPresenceOn ? 'vd-local-presence-btn_active' : 'vd-local-presence-btn_off'}`; }
    get localPresenceLabel()      { return 'Local Presence'; }
    get localPresenceStateLabel() { return this.isLocalPresenceOn ? 'ON' : 'OFF'; }

    // ── Recent calls / voicemail ──────────────────────────────────────────────
    get recentCalls() {
        return this._recentCalls.map(c => ({
            ...c,
            typeIcon:    c.missed ? 'utility:missed_call' : c.type === 'inbound' ? 'utility:incoming_call' : 'utility:outbound_call',
            typeClass:   `vd-dialer-calls__type-icon${c.missed ? ' vd-dialer-calls__type-icon_missed' : c.type === 'inbound' ? ' vd-dialer-calls__type-icon_in' : ' vd-dialer-calls__type-icon_out'}`,
            itemClass:   `vd-dialer-calls__item${c.missed ? ' vd-dialer-calls__item_missed' : ''}`,
            avatarClass: `vd-dialer-calls__avatar${c.missed ? ' vd-dialer-calls__avatar_missed' : ''}`,
            meta: c.missed ? `Missed · ${c.time}` : `${c.duration} · ${c.time}`,
        }));
    }

    get vmInboxItems() {
        return this._vmInboxItems.map(v => ({
            ...v,
            dialerItemClass: `vd-dialer-vm-inbox__item${v.unread ? ' vd-dialer-vm-inbox__item_unread' : ''}`,
        }));
    }

    // ── Log screen ────────────────────────────────────────────────────────────
    get dialerLogWho()          { return this.contactName || this.displayNumber || 'Recent call'; }
    get dialerNote()            { return this._dialerNote; }
    get dialerLogCountdown()    { return this._dialerLogCountdown; }
    get isDialerAutoLogging()   { return this._dialerAutoLogging; }
    get dialerLogProgressStyle(){ return `width:${(this._dialerLogCountdown / 10) * 100}%`; }
    get callTimerLabel()        { return this._fmt(this._timerSeconds); }

    get dialerOutcomeChips() {
        const isSelected = (v) => this._dialerOutcome === v;
        const isAi = this.isAiOutcome;
        return [
            { value: 'connected',  label: 'Connected'  },
            { value: 'voicemail',  label: 'Left VM'     },
            { value: 'no-answer',  label: 'No Answer'   },
            { value: 'gatekeeper', label: 'Gatekeeper'  },
        ].map(o => ({
            ...o,
            chipClass: `vd-dialer-log__chip${isSelected(o.value)
                ? isAi
                    ? ' vd-dialer-log__chip_active vd-dialer-log__chip_ai'
                    : ' vd-dialer-log__chip_active'
                : ''}`,
        }));
    }

    _fmt(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

    // ── Keypad handlers ───────────────────────────────────────────────────────
    handleDialpadInputChange(evt) {
        this._typedInput = evt.target.value.replace(/[^\d+*#()\-. ]/g, '').slice(0, 16);
    }
    handleDialpadKey(evt)  { this._typedInput = (this.displayNumber + evt.currentTarget.dataset.digit).slice(0, 16); }
    handleDialpadDelete()  { this._typedInput = this.displayNumber.slice(0, -1); }
    handleDialerTabSelect(evt) {
        const tab = evt.currentTarget.dataset.tab;
        // Clicking the active tab closes it; clicking a new tab opens it
        this.activeDialerTab = this.activeDialerTab === tab ? null : tab;
    }

    // ── Callfrom ──────────────────────────────────────────────────────────────
    handleToggleCallFrom(evt) {
        evt.stopPropagation();
        this.isCallFromOpen = !this.isCallFromOpen;
        if (this.isCallFromOpen) {
            const rect = evt.currentTarget.getBoundingClientRect();
            this.template.host.style.setProperty('--vd-callfrom-top',    'auto');
            this.template.host.style.setProperty('--vd-callfrom-bottom', `${window.innerHeight - rect.top + 6}px`);
            this.template.host.style.setProperty('--vd-callfrom-left',   `${rect.left}px`);
        }
    }
    handleSelectCallerNumber(evt) {
        evt.stopPropagation();
        this.activeCallerNumberValue = evt.currentTarget.dataset.value;
        this.isCallFromOpen = false;
    }
    handleToggleLocalPresence() { this.isLocalPresenceOn = !this.isLocalPresenceOn; }

    get isVmMenuOpen()      { return this._vmMenuOpen; }
    get isMidCallLogOpen()  { return this._midCallLogOpen; }
    get isDialerTabNotes()  { return this.activeDialerTab === 'notes'; }
    get autoLogEnabled()    { return this._autoLogEnabled; }
    get isAiOutcome()       { return !this._outcomeUserSelected; }

    handleAutoLogToggle(evt) { this._autoLogEnabled = evt.target.checked; }

    get dialerTabNotesClass() {
        return `vd-phone__tab-pill${this.activeDialerTab === 'notes' ? ' vd-phone__tab-pill_active' : ''}`;
    }

    get midCallLogBtnClass() {
        return `vd-phone__ctrl-btn${this._midCallLogOpen ? ' vd-phone__ctrl-btn_active' : ''}`;
    }

    handleToggleMidCallLog() { this._midCallLogOpen = !this._midCallLogOpen; }

    handleToggleVmMenu(evt) {
        evt.stopPropagation();
        this._vmMenuOpen = !this._vmMenuOpen;
    }

    handleDropVoicemail(evt) {
        this._vmMenuOpen = false;
        if (this._callState === 'connected') {
            this._dialerOutcome = 'voicemail';
            this._outcomeUserSelected = true;
            this.handleEndCall();
        }
    }

    handlePlayVoicemail(evt) {
        const id = evt.currentTarget.dataset.id;
        this._vmInboxItems = this._vmInboxItems.map(v =>
            v.id === id ? { ...v, unread: false } : v
        );
    }

    // ── Call controls ─────────────────────────────────────────────────────────
    handleToggleMute()   { this._isMuted    = !this._isMuted; }
    handleToggleHold()   { this._isOnHold   = !this._isOnHold; }
    handleToggleRecord() { this._isRecording = !this._isRecording; }
    handleTransfer()     { this.handleEndCall(); }
    handleCallBack(evt)  {
        const name = evt.currentTarget.dataset.name;
        const num  = evt.currentTarget.dataset.num;
        if (num) this._typedInput = num;
        this.handleStartCall();
    }

    // ── Call flow ─────────────────────────────────────────────────────────────
    handleExpandCall() {
        const el = this.template.querySelector('.vd-phone_docked');
        if (!el) { this._isCallExpanded = true; return; }
        const compactH = el.scrollHeight;
        el.style.maxHeight = compactH + 'px';
        el.style.overflow  = 'hidden';
        this._isCallExpanded = true;
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        requestAnimationFrame(() => requestAnimationFrame(() => {
            el.classList.add('vd-phone_expanding');
            el.style.maxHeight = el.scrollHeight + 'px';
            setTimeout(() => {
                el.classList.remove('vd-phone_expanding');
                el.style.maxHeight = '';
                el.style.overflow  = '';
            }, 380);
        }));
    }

    handleCollapseCall() {
        const el = this.template.querySelector('.vd-phone_docked');
        if (!el) { this._isCallExpanded = false; return; }
        el.style.overflow  = 'hidden';
        el.style.maxHeight = el.scrollHeight + 'px';
        el.offsetHeight; // force reflow
        el.classList.add('vd-phone_collapsing');
        el.style.maxHeight = '64px';
        setTimeout(() => {
            this._isCallExpanded = false;
            el.classList.remove('vd-phone_collapsing');
            setTimeout(() => {
                el.style.maxHeight = '';
                el.style.overflow  = '';
            }, 40);
        }, 270);
    }

    handleStartCall() {
        if (!this.displayNumber) return;
        this.activeDialerTab   = null;
        this._isCallExpanded   = true; // show expanded while ringing
        this._callState        = 'ringing';
        window.dispatchEvent(new CustomEvent('softphonecallstart'));
        this._isMuted          = false;
        this._isOnHold         = false;
        this._isRecording      = false;
        this._timerSeconds     = 0;
        setTimeout(() => {
            if (this._callState === 'ringing') {
                this._callState      = 'connected';
                this._isCallExpanded = false;
                this._startTimer();
                window.dispatchEvent(new CustomEvent('softphonecallconnected'));
            }
        }, 3000);
    }

    handleEndCall() {
        this._stopTimer();
        this._callState = 'ended';
        window.dispatchEvent(new CustomEvent('softphonecallend'));
        if (!this._outcomeUserSelected) this._dialerOutcome = 'connected';
        this._dialerAutoLogging = this._autoLogEnabled;
        if (this._autoLogEnabled) this._startLogCountdown();
    }

    _startTimer() {
        this._timerInterval = setInterval(() => { this._timerSeconds += 1; }, 1000);
    }
    _stopTimer() {
        if (this._timerInterval) { clearInterval(this._timerInterval); this._timerInterval = null; }
    }

    // ── Post-call log ─────────────────────────────────────────────────────────
    _startLogCountdown() {
        this._clearLogCountdown();
        this._dialerLogCountdown = 10;
        this._logInterval = setInterval(() => {
            this._dialerLogCountdown -= 1;
            if (this._dialerLogCountdown <= 0) { this._clearLogCountdown(); this._finishLog(); }
        }, 1000);
    }
    _clearLogCountdown() {
        if (this._logInterval) { clearInterval(this._logInterval); this._logInterval = null; }
    }
    _finishLog() {
        this._clearLogCountdown();
        const outcomeLabels = {
            'connected':  'Connected',
            'voicemail':  'Left Voicemail',
            'no-answer':  'No Answer',
            'gatekeeper': 'Gatekeeper',
        };
        window.dispatchEvent(new CustomEvent('softphonecalllogged', {
            detail: {
                outcome:     this._dialerOutcome,
                outcomeLabel: outcomeLabels[this._dialerOutcome] || this._dialerOutcome,
                notes:       this._dialerNote,
                phone:       this.displayNumber,
                name:        this.contactName || this.displayNumber,
                duration:    this._fmt(this._timerSeconds),
            },
        }));
        this._callState         = 'idle';
        this._dialerAutoLogging = false;
        this._timerSeconds      = 0;
        this._typedInput          = '';
        this._dialerNote          = '';
        this.activeDialerTab      = null;
        this._outcomeUserSelected = false;
        this.dispatchEvent(new CustomEvent('close'));
    }

    handleDialerOutcome(evt) {
        this._dialerOutcome        = evt.currentTarget.dataset.value;
        this._outcomeUserSelected  = true;
        this._clearLogCountdown();
        this._dialerAutoLogging = false;
    }
    handleDialerNoteInput(evt) { this._dialerNote = evt.target.value; }
    handleCancelDialerAutoLog() { this._clearLogCountdown(); this._dialerAutoLogging = false; }
    handleDialerLogSubmit()  { this._finishLog(); }
    handleDialerRedial() {
        this._clearLogCountdown();
        this._dialerAutoLogging = false;
        this._callState        = 'idle';
        this._timerSeconds     = 0;
        // Return to pre-call ready state
        this.activeDialerTab   = null;
    }

    // ── Drag ──────────────────────────────────────────────────────────────────
    handleDialerDragStart(evt) {
        evt.preventDefault();
        const panel = this.template.querySelector('.vd-phone_docked');
        if (!panel) return;
        const rect = panel.getBoundingClientRect();
        this._dialerDragging    = false;
        this._dialerDragStartX  = evt.clientX;
        this._dialerDragStartY  = evt.clientY;
        this._dialerPanelStartX = rect.left;
        this._dialerPanelStartY = rect.top;

        this._dialerMoveHandler = (e) => {
            const dx = e.clientX - this._dialerDragStartX;
            const dy = e.clientY - this._dialerDragStartY;
            if (!this._dialerDragging && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
                this._dialerDragging = true;
            }
            if (this._dialerDragging) {
                const w = panel.offsetWidth  || 360;
                const h = panel.offsetHeight || 400;
                this._dialerPosX = Math.max(0, Math.min(window.innerWidth  - w, this._dialerPanelStartX + dx));
                this._dialerPosY = Math.max(0, Math.min(window.innerHeight - h, this._dialerPanelStartY + dy));
            }
        };
        this._dialerUpHandler = () => {
            window.removeEventListener('mousemove', this._dialerMoveHandler);
            window.removeEventListener('mouseup',   this._dialerUpHandler);
            this._dialerDragging = false;
            // Close is handled by onclick on the drag handle, not here,
            // so ANY window mouseup (e.g. keypad click) never closes the widget
        };
        window.addEventListener('mousemove', this._dialerMoveHandler);
        window.addEventListener('mouseup',   this._dialerUpHandler);
    }

    handleDragHandleTap() {
        // Fires only when the drag handle pill itself is clicked (not from other elements)
        if (!this._dialerDragging) {
            this._dialerPosX = null;
            this._dialerPosY = null;
            this.dispatchEvent(new CustomEvent('close'));
        }
    }
}
