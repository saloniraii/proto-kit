import { LightningElement, api, wire } from 'lwc';
import { subscribe, unsubscribe, MessageContext } from 'lightning/messageService';
import PRIORITY_CHANNEL from '@salesforce/messageChannel/PrioritySelection__c';

// Mock graphs. Each node: { id, name, title, initials, known (blue/grey), badge, x, y }
// Canvas is 320 x 260; center node at 160,130.
const GRAPHS = {
    'Ava Bennett': {
        center: { id: 'c', name: 'Ava Bennett', title: 'Financial Director', initials: 'AB' },
        colleagues: [
            { id: 'n1', name: 'Robert Lin', title: 'CFO', initials: 'RL', known: false, badge: 'Economic Buyer (inferred)', badgeClass: 'badge-econ', x: 70,  y: 50 },
            { id: 'n2', name: 'Priya Shah', title: 'Head of Dev Ops', initials: 'PS', known: true, badge: 'Blocker risk', badgeClass: 'badge-blocker', x: 260, y: 60 },
            { id: 'n3', name: 'Mark Ellis', title: 'VP Finance Ops', initials: 'ME', known: true, badge: null, badgeClass: null, x: 40,  y: 170 },
            { id: 'n4', name: 'Jenna Park', title: 'Treasury Analyst', initials: 'JP', known: false, badge: 'Champion (likely)', badgeClass: 'badge-champion', x: 280, y: 180 },
            { id: 'n5', name: 'Sam Cortez', title: 'Controller', initials: 'SC', known: false, badge: null, badgeClass: null, x: 160, y: 230 }
        ],
        footer: 'Based on 4 similar closed-won deals in FinServ'
    },
    'Susan Chang': {
        center: { id: 'c', name: 'Susan Chang', title: 'VP of Finance', initials: 'SC' },
        colleagues: [
            { id: 'n1', name: 'Daniel Ng',  title: 'CFO',             initials: 'DN', known: true,  badge: 'Economic Buyer (inferred)', badgeClass: 'badge-econ', x: 70, y: 60 },
            { id: 'n2', name: 'Maya Patel', title: 'FP&A Lead',       initials: 'MP', known: true,  badge: null, badgeClass: null, x: 260, y: 70 },
            { id: 'n3', name: 'Alex Cho',   title: 'Dir. Accounting', initials: 'AC', known: false, badge: null, badgeClass: null, x: 60, y: 190 },
            { id: 'n4', name: 'Nia Roberts', title: 'Procurement',    initials: 'NR', known: false, badge: 'Blocker risk', badgeClass: 'badge-blocker', x: 270, y: 180 }
        ],
        footer: 'Based on 2 similar closed-won deals'
    },
    'Orion Chiu': {
        center: { id: 'c', name: 'Orion Chiu', title: 'Finance Director', initials: 'OC' },
        colleagues: [
            { id: 'n1', name: 'Linda Wu',    title: 'VP Finance',    initials: 'LW', known: false, badge: 'Economic Buyer (inferred)', badgeClass: 'badge-econ', x: 160, y: 40 },
            { id: 'n2', name: 'Kai Ortiz',   title: 'Treasury Lead', initials: 'KO', known: true,  badge: 'Champion (likely)', badgeClass: 'badge-champion', x: 60, y: 150 },
            { id: 'n3', name: 'Derek Moss', title: 'SAP Admin',      initials: 'DM', known: false, badge: 'Blocker risk', badgeClass: 'badge-blocker', x: 270, y: 150 }
        ],
        footer: 'Based on 3 similar SAP TRM accounts'
    },
    'Peter Parker': {
        center: { id: 'c', name: 'Peter Parker', title: 'Financial Director', initials: 'PP' },
        colleagues: [
            { id: 'n1', name: 'Sarah Kent',  title: 'CFO',          initials: 'SK', known: true,  badge: 'Economic Buyer (inferred)', badgeClass: 'badge-econ', x: 80, y: 60 },
            { id: 'n2', name: 'Tom Li',      title: 'Finance Ops',  initials: 'TL', known: true,  badge: 'Champion (likely)', badgeClass: 'badge-champion', x: 260, y: 80 },
            { id: 'n3', name: 'Rosa Vega',   title: 'Treasury',     initials: 'RV', known: false, badge: null, badgeClass: null, x: 160, y: 230 }
        ],
        footer: 'Based on 2 recent AeroGrid-similar deals'
    },
    'Jacob Webster': {
        center: { id: 'c', name: 'Jacob Webster', title: 'Finance Lead', initials: 'JW' },
        colleagues: [
            { id: 'n1', name: 'Erica Vance',  title: 'CFO',              initials: 'EV', known: false, badge: 'Economic Buyer (inferred)', badgeClass: 'badge-econ', x: 60, y: 60 },
            { id: 'n2', name: 'Paul Greer',   title: 'VP Accounting',    initials: 'PG', known: false, badge: null, badgeClass: null, x: 260, y: 60 },
            { id: 'n3', name: 'Mira Hoffman', title: 'Procurement Lead', initials: 'MH', known: true,  badge: null, badgeClass: null, x: 160, y: 230 }
        ],
        footer: 'Based on 2 similar mid-market deals'
    }
};

export default class FigmaRelationshipMapV2 extends LightningElement {
    @wire(MessageContext) messageContext;
    @api version = 1;
    _subscription = null;

    _selection = null;

    get isVersion2() {
        const v = Number(this.version);
        return v === 2 || v === 3 || v === 4;
    }

    get mapCardClass() {
        return this.isVersion2 ? 'map-card map-card-v2' : 'map-card';
    }

    @api
    get selection() {
        return this._selection;
    }
    set selection(value) {
        this._selection = value;
    }

    renderedCallback() {
        if (!this._subscription && this.messageContext) {
            this._subscription = subscribe(this.messageContext, PRIORITY_CHANNEL, (msg) => {
                this._selection = msg;
            });
        }
    }

    disconnectedCallback() {
        if (this._subscription) {
            unsubscribe(this._subscription);
            this._subscription = null;
        }
    }

    get graph() {
        const name = this._selection?.name;
        return (name && GRAPHS[name]) || null;
    }

    get hasGraph() {
        return !!this.graph;
    }

    get showEmptyState() {
        return !this.hasGraph;
    }

    get centerNode() {
        return this.graph?.center || null;
    }

    get colleagues() {
        const g = this.graph;
        if (!g) return [];
        const cx = 160;
        const cy = 130;
        return g.colleagues.map((c) => {
            const edgeClass = c.known ? 'edge edge-known' : 'edge edge-unknown';
            const nodeClass = c.known ? 'node node-known' : 'node node-unknown';
            const badgeDy = c.badge ? '-36' : '0';
            return {
                ...c,
                x1: cx,
                y1: cy,
                edgeClass,
                nodeClass,
                badgeDy
            };
        });
    }

    get footerText() {
        return this.graph?.footer || '';
    }

    get prospectName() {
        return this._selection?.name || '';
    }

    handleNodeClick(event) {
        // Stub: future version swaps selection to the clicked colleague.
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('nodeclick', { detail: { id } }));
    }
}