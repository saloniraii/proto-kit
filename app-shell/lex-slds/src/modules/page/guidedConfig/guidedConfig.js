import { LightningElement } from 'lwc';

/**
 * Agent Home — Guided Configuration.
 *
 * Composite page: left rail of config sections + right content area that
 * renders one distinct sub-component per section (Home, Agents, Permissions,
 * Knowledge Center MVP, Knowledge Center, Channel Settings). Each sub-component
 * receives a `state` prop that flips between two named prototype states:
 *
 *   - `zero`  — first-time setup / "no agents yet" empty states
 *   - `built` — populated dashboard, populated tables
 *
 * The active section and state are driven by URL query parameters so a link
 * to `/sales/guided-config?state=zero_state&section=agents` deep-links to the
 * "no agents yet" empty state on the Agents sub-page. State is also mirrored
 * to `localStorage.gcProtoState` so it persists between navigations.
 */

const STATE_STORAGE_KEY = 'gcProtoState';
const SECTION_STORAGE_KEY = 'gcProtoSection';

const SECTIONS = [
    { id: 'home',        label: 'Home',                 icon: 'utility:home' },
    { id: 'agents',      label: 'Agents',               icon: 'utility:agent_astro' },
    { id: 'permissions', label: 'Permissions',          icon: 'utility:lock' },
    { id: 'kb-mvp',      label: 'Knowledge Center MVP', icon: 'utility:knowledge_base' },
    { id: 'kb',          label: 'Knowledge Center',     icon: 'utility:knowledge_base' },
    { id: 'channels',    label: 'Channel Settings',     icon: 'utility:settings' },
];

const DEFAULT_SECTION = 'home';
const DEFAULT_STATE = 'built';

function normalizeState(raw) {
    if (!raw) return null;
    const v = String(raw).toLowerCase();
    if (v === 'zero' || v === 'zero_state' || v === 'zerostate') return 'zero';
    if (v === 'built' || v === 'built_state' || v === 'builtstate') return 'built';
    return null;
}

function normalizeSection(raw) {
    if (!raw) return null;
    const v = String(raw).toLowerCase();
    return SECTIONS.some((s) => s.id === v) ? v : null;
}

function readSearch() {
    try {
        // Query params live in `location.search` in path mode and after the
        // hash fragment in hash mode. Support both.
        const rawSearch = window.location.search
            || (window.location.hash.includes('?')
                ? '?' + window.location.hash.split('?').slice(1).join('?')
                : '');
        return new URLSearchParams(rawSearch);
    } catch {
        return new URLSearchParams();
    }
}

function readStorage(key) {
    try { return localStorage.getItem(key); } catch { return null; }
}
function writeStorage(key, value) {
    try { localStorage.setItem(key, value); } catch { /* non-fatal */ }
}

export default class GuidedConfig extends LightningElement {
    activeSection = DEFAULT_SECTION;
    protoState = DEFAULT_STATE;
    hasBanner = true;

    connectedCallback() {
        this._hydrateFromUrl();
        window.addEventListener('popstate', this._handlePopstate);
        window.addEventListener('hashchange', this._handlePopstate);
    }

    disconnectedCallback() {
        window.removeEventListener('popstate', this._handlePopstate);
        window.removeEventListener('hashchange', this._handlePopstate);
    }

    _handlePopstate = () => this._hydrateFromUrl();

    _hydrateFromUrl() {
        const search = readSearch();
        const urlSection = normalizeSection(search.get('section'));
        const urlState   = normalizeState(search.get('state'));
        const storedSection = normalizeSection(readStorage(SECTION_STORAGE_KEY));
        const storedState   = normalizeState(readStorage(STATE_STORAGE_KEY));

        this.activeSection = urlSection ?? storedSection ?? DEFAULT_SECTION;
        this.protoState    = urlState   ?? storedState   ?? DEFAULT_STATE;

        if (urlSection) writeStorage(SECTION_STORAGE_KEY, urlSection);
        if (urlState)   writeStorage(STATE_STORAGE_KEY, urlState);
    }

    _writeUrl() {
        const search = readSearch();
        search.set('section', this.activeSection);
        search.set('state', this.protoState);
        const qs = `?${search.toString()}`;
        // Preserve path/hash structure to avoid clobbering the router.
        if (window.location.hash.startsWith('#/')) {
            const [hashPath] = window.location.hash.split('?');
            history.replaceState({}, '', `${hashPath}${qs}`);
        } else {
            history.replaceState({}, '', `${window.location.pathname}${qs}`);
        }
    }

    get sections() {
        return SECTIONS.map((s) => ({
            ...s,
            isActive: s.id === this.activeSection,
        }));
    }

    get isZeroState() { return this.protoState === 'zero'; }
    get isBuiltState() { return this.protoState === 'built'; }

    get isHome()        { return this.activeSection === 'home'; }
    get isAgents()      { return this.activeSection === 'agents'; }
    get isPermissions() { return this.activeSection === 'permissions'; }
    get isKbMvp()       { return this.activeSection === 'kb-mvp'; }
    get isKb()          { return this.activeSection === 'kb'; }
    get isChannels()    { return this.activeSection === 'channels'; }

    get activeLabel() {
        return SECTIONS.find((s) => s.id === this.activeSection)?.label ?? 'Home';
    }

    get breadcrumbTrail() {
        if (this.activeSection === 'home') return 'Home';
        return `Home / ${this.activeLabel}`;
    }

    get repoHref() {
        return 'https://git.soma.salesforce.com/scg-design-engineering/proto-kit/tree/rev/seller-ex/pherur/guided-config';
    }

    get lastSavedLabel() {
        const now = new Date();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const yyyy = now.getFullYear();
        const hh12 = ((now.getHours() + 11) % 12) + 1;
        const min = String(now.getMinutes()).padStart(2, '0');
        const mer = now.getHours() < 12 ? 'AM' : 'PM';
        return `Last saved on ${mm}/${dd}/${yyyy}, ${String(hh12).padStart(2, '0')}:${min} ${mer}`;
    }

    handleSectionChange(event) {
        const nextId = event.detail?.sectionId;
        if (!nextId || nextId === this.activeSection) return;
        this.activeSection = nextId;
        writeStorage(SECTION_STORAGE_KEY, nextId);
        this._writeUrl();
    }

    handleStateChange(event) {
        const nextState = normalizeState(event.detail?.state);
        if (!nextState || nextState === this.protoState) return;
        this.protoState = nextState;
        writeStorage(STATE_STORAGE_KEY, nextState);
        this._writeUrl();
    }

    handleBuildAgent() {
        // Programmatic parity with the reference prototype's "Build New Agent"
        // toolbar CTA — routes the user into a wizard. For the prototype we
        // just flip to the Agents section and let the sub-page render its
        // populated state so the flow reads end-to-end.
        this.activeSection = 'agents';
        this.protoState = 'built';
        writeStorage(SECTION_STORAGE_KEY, 'agents');
        writeStorage(STATE_STORAGE_KEY, 'built');
        this._writeUrl();
    }

    handleDismissBanner() {
        this.hasBanner = false;
    }
}
