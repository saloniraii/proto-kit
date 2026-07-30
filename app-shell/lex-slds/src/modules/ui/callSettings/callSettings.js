import { LightningElement, api } from 'lwc';

/**
 * Compact 2-tab settings modal for the GA / GA+ (262 / 262ga) inbox panel.
 * Tabs: "Caller ID" (claim numbers) and "Settings" (browser + audio/device).
 * Self-contained so it doesn't depend on the softphone's larger 3-tab modal.
 */
const CALLER_NUMBERS = [
    { number: '+1 (415) 555-0100', label: 'Best West Auto Care', claimed: true },
    { number: '+1 (628) 555-0142', label: 'Service Center', claimed: true },
    { number: '+1 (800) 555-0199', label: 'Toll-free', claimed: true },
    { number: '+1 (415) 555-0177', label: 'Sales Hotline', claimed: false },
    { number: '+1 (510) 555-0130', label: 'North Bay Office', claimed: false },
    { number: '+44 (20) 555-0148', label: 'London Support', claimed: false },
];

function countryCodeOf(number) {
    const m = String(number).match(/^\+(\d+)/);
    return m ? `+${m[1]}` : '';
}
function areaCodeOf(number) {
    const m = String(number).match(/\((\d+)\)/);
    return m ? m[1] : '';
}

export default class CallSettings extends LightningElement {
    static renderMode = 'light';

    /** Tab to open on ('callerid' | 'settings'). */
    @api
    get activeTab() {
        return this.tab;
    }
    set activeTab(value) {
        if (value === 'callerid' || value === 'settings') this.tab = value;
    }

    tab = 'callerid';

    numbers = CALLER_NUMBERS.map((n) => ({ ...n }));
    cidCountryFilter = '';
    cidAreaFilter = '';

    browserNotify = true;
    region = 'US';
    outputDeviceId = 'default';
    inputDeviceId = 'default';
    micTesting = false;
    shortcutsOpen = false;
    audioConn = { state: 'idle' };

    regionOptions = [
        { value: 'US', label: 'United States (us-east)' },
        { value: 'EU', label: 'Europe (eu-west)' },
        { value: 'AP', label: 'Asia Pacific (ap-south)' },
    ];

    outputDevices = [
        { id: 'default', label: 'Default \u2013 System Speakers' },
        { id: 'headset', label: 'Jabra Headset' },
    ];
    inputDevices = [
        { id: 'default', label: 'Default \u2013 System Microphone' },
        { id: 'headset', label: 'Jabra Headset Mic' },
    ];

    keyboardShortcuts = [
        { action: 'Answer call', keys: 'Enter' },
        { action: 'Hang up', keys: 'Esc' },
        { action: 'Mute / unmute', keys: 'M' },
        { action: 'Open dialpad', keys: 'D' },
    ];

    /* ---- tabs ---- */
    get isCallerId() {
        return this.tab === 'callerid';
    }
    get isSettings() {
        return this.tab === 'settings';
    }
    get callerIdTabClass() {
        return `cs-tab${this.isCallerId ? ' cs-tab--active' : ''}`;
    }
    get settingsTabClass() {
        return `cs-tab${this.isSettings ? ' cs-tab--active' : ''}`;
    }
    handleTab(e) {
        const tab = e.currentTarget.dataset.tab;
        if (tab) this.tab = tab;
    }

    /* ---- caller id ---- */
    get cidCountryOptions() {
        const seen = new Set();
        return this.numbers
            .map((n) => countryCodeOf(n.number))
            .filter((c) => c && !seen.has(c) && seen.add(c))
            .map((c) => ({ value: c, label: c }));
    }
    get cidAreaOptions() {
        const seen = new Set();
        return this.numbers
            .map((n) => areaCodeOf(n.number))
            .filter((a) => a && !seen.has(a) && seen.add(a))
            .map((a) => ({ value: a, label: a }));
    }
    get callerNumberRows() {
        return this.numbers
            .filter((n) => !this.cidCountryFilter || countryCodeOf(n.number) === this.cidCountryFilter)
            .filter((n) => !this.cidAreaFilter || areaCodeOf(n.number) === this.cidAreaFilter)
            .map((n) => ({
                number: n.number,
                label: n.label,
                statusLabel: n.claimed ? 'Claimed' : 'Available',
                statusClass: n.claimed ? 'cs-status cs-status--on' : 'cs-status',
                btnLabel: n.claimed ? 'Release' : 'Claim',
                btnClass: n.claimed ? 'cs-btn cs-btn--ghost' : 'cs-btn cs-btn--brand',
            }));
    }
    get hasCallerNumberRows() {
        return this.callerNumberRows.length > 0;
    }
    handleCidCountryFilter(e) {
        this.cidCountryFilter = e.target.value;
    }
    handleCidAreaFilter(e) {
        this.cidAreaFilter = e.target.value;
    }
    handleToggleClaim(e) {
        const number = e.currentTarget.dataset.number;
        this.numbers = this.numbers.map((n) => (n.number === number ? { ...n, claimed: !n.claimed } : n));
    }

    /* ---- settings ---- */
    get browserNotifySwitchClass() {
        return `cs-switch${this.browserNotify ? ' cs-switch--on' : ''}`;
    }
    get outputDeviceRows() {
        return this.outputDevices.map((d) => ({ ...d, selected: d.id === this.outputDeviceId }));
    }
    get inputDeviceRows() {
        return this.inputDevices.map((d) => ({ ...d, selected: d.id === this.inputDeviceId }));
    }
    get micTestBtnClass() {
        return `cs-testbtn${this.micTesting ? ' cs-testbtn--on' : ''}`;
    }
    get micTestLabel() {
        return this.micTesting ? 'Stop mic test' : 'Test your mic';
    }
    get configureShortcutsLabel() {
        return this.shortcutsOpen ? 'Hide keyboard shortcuts' : 'Configure keyboard shortcuts';
    }
    get audioConnClass() {
        if (this.audioConn.state === 'ok') return 'cs-conn cs-conn--ok';
        if (this.audioConn.state === 'fail') return 'cs-conn cs-conn--fail';
        return 'cs-conn';
    }
    get audioConnIcon() {
        if (this.audioConn.state === 'ok') return 'utility:success';
        if (this.audioConn.state === 'fail') return 'utility:error';
        return 'utility:info';
    }
    get audioConnLabel() {
        if (this.audioConn.state === 'ok') return 'Connected \u00b7 12 ms latency';
        if (this.audioConn.state === 'fail') return 'Connection failed (err 3021)';
        return 'Not tested yet';
    }

    handleToggleBrowserNotify() {
        this.browserNotify = !this.browserNotify;
    }
    handleRegionChange(e) {
        this.region = e.target.value;
    }
    handleOutputDeviceChange(e) {
        this.outputDeviceId = e.target.value;
    }
    handleInputDeviceChange(e) {
        this.inputDeviceId = e.target.value;
    }
    handleTestAudioConn() {
        this.audioConn = { state: 'ok' };
    }
    handleToggleMicTest() {
        this.micTesting = !this.micTesting;
    }
    handleConfigureShortcuts() {
        this.shortcutsOpen = !this.shortcutsOpen;
    }

    /* ---- close ---- */
    handleClose() {
        this.dispatchEvent(new CustomEvent('close'));
    }
    stop(e) {
        e.stopPropagation();
    }
}
