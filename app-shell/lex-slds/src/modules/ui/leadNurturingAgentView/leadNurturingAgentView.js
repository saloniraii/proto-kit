import { LightningElement, api } from 'lwc';
import { getAllLeads } from 'data/leads';
import { getAllContacts } from 'data/contacts';
import {
    assignMonitorSegments,
    filterByMonitorSegment
} from 'data/monitorKpis';

/**
 * Runs `callback` once the browser has painted. requestAnimationFrame
 * fires just before the next paint, so the nested timeout lands right
 * after it.
 */
function afterNextPaint(callback) {
    requestAnimationFrame(() => setTimeout(callback, 0));
}

const NAME_COLUMN = {
    label: 'Name',
    type: 'namePreview',
    fieldName: 'name',
    sortable: true,
    initialWidth: 190,
    typeAttributes: {
        label: { fieldName: 'name' },
        url: { fieldName: 'nameUrl' },
        recordId: { fieldName: 'id' }
    }
};

const ACTION_COLUMN = {
    type: 'action',
    typeAttributes: {
        rowActions: [
            { label: 'View', name: 'view' },
            { label: 'Edit', name: 'edit' },
            { label: 'Reassign', name: 'reassign' }
        ]
    }
};

// Shared Lead Nurturing columns. Cell behavior for Next/Last/Reply
// changes with the selected Monitor KPI / sub-KPI.
const COLUMNS = [
    NAME_COLUMN,
    { label: 'Title', fieldName: 'title', sortable: true, initialWidth: 170 },
    { label: 'Company', fieldName: 'company', sortable: true, initialWidth: 160 },
    { label: 'Lead Source', fieldName: 'leadSource', sortable: true, initialWidth: 130 },
    { label: 'Lead Status', fieldName: 'leadStatus', sortable: true, initialWidth: 130 },
    {
        label: 'Lead Owner',
        fieldName: 'ownerUrl',
        type: 'url',
        sortable: true,
        initialWidth: 150,
        typeAttributes: { label: { fieldName: 'owner' }, target: '_self' }
    },
    { label: 'Outreaches', fieldName: 'outreachesLabel', sortable: true, initialWidth: 110 },
    {
        label: 'Last Outreach',
        type: 'lastOutreach',
        initialWidth: 180,
        typeAttributes: {
            iconName: { fieldName: 'lastOutreachIcon' },
            text: { fieldName: 'lastOutreachText' },
            showError: { fieldName: 'lastOutreachShowError' },
            errorTitle: { fieldName: 'lastOutreachErrorTitle' },
            errorDate: { fieldName: 'lastOutreachErrorDate' },
            errorBody: { fieldName: 'lastOutreachErrorBody' }
        }
    },
    {
        label: 'Next Outreach',
        type: 'nextOutreach',
        initialWidth: 180,
        typeAttributes: {
            iconName: { fieldName: 'nextOutreachIcon' },
            text: { fieldName: 'nextOutreachText' },
            priority: { fieldName: 'nextOutreachPriority' },
            scheduledDate: { fieldName: 'nextOutreachScheduledDate' },
            showPriority: { fieldName: 'nextOutreachShowPriority' }
        }
    },
    {
        label: 'Reply',
        type: 'iconText',
        initialWidth: 90,
        typeAttributes: {
            iconName: { fieldName: 'replyIcon' },
            iconSize: 'x-small',
            iconStyle: { fieldName: 'replyIconStyle' },
            text: { fieldName: 'replyText' }
        }
    },
    { label: 'Sent From', fieldName: 'sentFrom', sortable: true, initialWidth: 180 },
    ACTION_COLUMN
];

const OUTREACH_COUNTS = ['4 of 5', '2 of 5', '5 of 5', '1 of 5', '3 of 5', '0 of 5', '1 of 3', '2 of 3'];
const LAST_OUTREACHES = [
    { icon: 'utility:email', text: 'Yesterday' },
    { icon: 'utility:chat', text: '2 days ago' },
    { icon: 'utility:email', text: 'Today' },
    { icon: 'utility:email', text: '3 days ago' },
    { icon: 'utility:chat', text: '5 days ago' },
    { icon: '', text: '-' }
];
const NEXT_OUTREACHES = [
    { icon: 'utility:email', text: 'Today', priority: 'High', scheduledDate: '12/10/2025 (Today)' },
    { icon: 'utility:chat', text: 'Tomorrow', priority: 'Low', scheduledDate: '12/11/2025 (Tomorrow)' },
    { icon: 'utility:email', text: 'Yesterday', priority: 'High', scheduledDate: '12/09/2025 (Yesterday)' },
    { icon: 'utility:email', text: '2 days ago', priority: 'Low', scheduledDate: '12/08/2025' },
    { icon: 'utility:chat', text: 'Today', priority: 'High', scheduledDate: '12/10/2025 (Today)' },
    { icon: 'utility:email', text: '3 days ago', priority: 'Low', scheduledDate: '12/07/2025' }
];
const LEAD_SOURCES = ['Web', 'Referral', 'Partner', 'Trade Show', 'Event', 'Cold Call'];
const LEAD_STATUSES = ['New', 'Working', 'Nurturing', 'Qualified', 'Unqualified'];
const SENT_FROM = [
    'Lead Nurturing Agent',
    'sdr@company.com',
    'outreach@company.com',
    'nurture@company.com'
];
const ERROR_DATES = ['4/7/2025', '4/8/2025', '4/9/2025', '4/10/2025'];
const ERROR_BODY =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation.';

const REPLY_TICK = {
    icon: 'utility:success',
    iconStyle: 'color: var(--slds-g-color-success-1, #0b827c);',
    text: ''
};
const REPLY_EMPTY = { icon: '', iconStyle: '', text: '-' };

const ADDITIONAL_CONTACTS = [
    { id: 'ln-ct-01', name: 'Amina Yusuf', title: 'VP Revenue Operations', company: 'Northstar Logistics', owner: 'Sarah Chen' },
    { id: 'ln-ct-02', name: 'Mateo Silva', title: 'Head of Procurement', company: 'Atlas Manufacturing', owner: 'Carlos Reyes' },
    { id: 'ln-ct-03', name: 'Keiko Watanabe', title: 'Chief Marketing Officer', company: 'Hikari Retail', owner: 'Priya Patel' },
    { id: 'ln-ct-04', name: 'Noah Williams', title: 'Director of IT', company: 'Summit Health', owner: 'Marcus Hill' },
    { id: 'ln-ct-05', name: 'Fatima Al-Sayed', title: 'VP Customer Success', company: 'Crescent Software', owner: 'Sarah Chen' },
    { id: 'ln-ct-06', name: 'Luca Moretti', title: 'Finance Director', company: 'Verona Foods', owner: 'Carlos Reyes' },
    { id: 'ln-ct-07', name: 'Zanele Dlamini', title: 'Head of Sales', company: 'Ubuntu Energy', owner: 'Priya Patel' },
    { id: 'ln-ct-08', name: 'Henrik Olsen', title: 'Chief Operating Officer', company: 'Nordic Transit', owner: 'Marcus Hill' },
    { id: 'ln-ct-09', name: 'Camila Torres', title: 'Growth Marketing Lead', company: 'Solara Media', owner: 'Sarah Chen' },
    { id: 'ln-ct-10', name: 'Arjun Malhotra', title: 'VP Digital Strategy', company: 'Pioneer Banking', owner: 'Carlos Reyes' },
    { id: 'ln-ct-11', name: 'Sophie Bernard', title: 'Director of Analytics', company: 'Lumiere Commerce', owner: 'Priya Patel' },
    { id: 'ln-ct-12', name: 'Kwame Asante', title: 'Head of Partnerships', company: 'Accra Telecom', owner: 'Marcus Hill' },
    { id: 'ln-ct-13', name: 'Elena Popescu', title: 'VP Product', company: 'Danube Systems', owner: 'Sarah Chen' },
    { id: 'ln-ct-14', name: 'Min-jun Park', title: 'Director of Operations', company: 'Han River Mobility', owner: 'Carlos Reyes' },
    { id: 'ln-ct-15', name: 'Isabella Rossi', title: 'Chief Revenue Officer', company: 'Aurelia Design', owner: 'Priya Patel' },
    { id: 'ln-ct-16', name: 'Tobias Lang', title: 'Head of Enterprise Sales', company: 'Baltic Freight', owner: 'Marcus Hill' },
    { id: 'ln-ct-17', name: 'Priya Raman', title: 'Director of Marketing Ops', company: 'Meridian Textiles', owner: 'Sarah Chen' },
    { id: 'ln-ct-18', name: 'Gabriel Mendes', title: 'VP Business Development', company: 'Copacabana Foods', owner: 'Carlos Reyes' },
    { id: 'ln-ct-19', name: 'Anneke de Vries', title: 'Chief Information Officer', company: 'Delta Waterworks', owner: 'Priya Patel' },
    { id: 'ln-ct-20', name: 'Jonah Weiss', title: 'Head of Customer Marketing', company: 'Cobblestone Retail', owner: 'Marcus Hill' },
    { id: 'ln-ct-21', name: 'Leila Farahani', title: 'Director of Revenue Strategy', company: 'Persepolis Travel', owner: 'Sarah Chen' },
    { id: 'ln-ct-22', name: 'Diego Herrera', title: 'VP Operations', company: 'Andes Mining Group', owner: 'Carlos Reyes' },
    { id: 'ln-ct-23', name: 'Sinead Byrne', title: 'Head of Digital Commerce', company: 'Shannon Sportswear', owner: 'Priya Patel' },
    { id: 'ln-ct-24', name: 'Ayaka Kobayashi', title: 'Chief Strategy Officer', company: 'Tsubaki Robotics', owner: 'Marcus Hill' },
    { id: 'ln-ct-25', name: 'Marcus Adeyemi', title: 'Director of Sales Enablement', company: 'Sahara Energy', owner: 'Sarah Chen' },
    { id: 'ln-ct-26', name: 'Clara Winters', title: 'VP Customer Experience', company: 'Frostline Appliances', owner: 'Carlos Reyes' },
    { id: 'ln-ct-27', name: 'Ravi Chandran', title: 'Head of Platform Partnerships', company: 'Konkan Cloud', owner: 'Priya Patel' },
    { id: 'ln-ct-28', name: 'Yasmin Haddad', title: 'Director of Field Marketing', company: 'Levant Hospitality', owner: 'Marcus Hill' },
    { id: 'ln-ct-29', name: 'Peter Nowak', title: 'Chief Commercial Officer', company: 'Vistula Logistics', owner: 'Sarah Chen' },
    { id: 'ln-ct-30', name: 'Grace Achieng', title: 'VP Product Marketing', company: 'Rift Valley Agritech', owner: 'Carlos Reyes' },
    { id: 'ln-ct-31', name: 'Oskar Lindqvist', title: 'Head of Sales Operations', company: 'Norrland Timber', owner: 'Priya Patel' },
    { id: 'ln-ct-32', name: 'Meera Joshi', title: 'Director of Analytics', company: 'Sabarmati Finance', owner: 'Marcus Hill' },
    { id: 'ln-ct-33', name: 'Felipe Duarte', title: 'VP Channel Sales', company: 'Iberia Components', owner: 'Sarah Chen' },
    { id: 'ln-ct-34', name: 'Nadia Petrova', title: 'Chief Growth Officer', company: 'Volga Consumer Brands', owner: 'Carlos Reyes' },
    { id: 'ln-ct-35', name: 'Simon Abara', title: 'Head of Procurement', company: 'Gulf Coast Marine', owner: 'Priya Patel' }
];

const ADDITIONAL_LEADS = [
    { id: 'ln-l-01', name: 'Daria Volkov', title: 'IT Program Manager', company: 'Orion Shipping', owner: 'Marcus Hill', status: 'New', leadSource: 'Web' },
    { id: 'ln-l-02', name: 'Malik Thompson', title: 'VP Sales', company: 'Brightline Security', owner: 'Sarah Chen', status: 'Working', leadSource: 'Referral' },
    { id: 'ln-l-03', name: 'Ana Ribeiro', title: 'Head of E-commerce', company: 'Lisbon Market', owner: 'Carlos Reyes', status: 'Nurturing', leadSource: 'Partner' },
    { id: 'ln-l-04', name: 'Yuki Mori', title: 'Data Platform Lead', company: 'Sakura Analytics', owner: 'Priya Patel', status: 'Qualified', leadSource: 'Event' },
    { id: 'ln-l-05', name: 'Tariq Hassan', title: 'Procurement Director', company: 'Nile Construction', owner: 'Marcus Hill', status: 'Working', leadSource: 'Trade Show' },
    { id: 'ln-l-06', name: 'Amelia Grant', title: 'Chief People Officer', company: 'Beacon Learning', owner: 'Sarah Chen', status: 'New', leadSource: 'Web' },
    { id: 'ln-l-07', name: 'Bruno Costa', title: 'Director of Finance', company: 'Rio Capital', owner: 'Carlos Reyes', status: 'Nurturing', leadSource: 'Referral' },
    { id: 'ln-l-08', name: 'Nia Mensah', title: 'VP Marketing', company: 'Coastal Foods', owner: 'Priya Patel', status: 'Qualified', leadSource: 'Partner' },
    { id: 'ln-l-09', name: 'Jakob Fischer', title: 'Head of Infrastructure', company: 'Rhine Networks', owner: 'Marcus Hill', status: 'Working', leadSource: 'Cold Call' },
    { id: 'ln-l-10', name: 'Maya Kapoor', title: 'Revenue Operations Lead', company: 'Indigo Cloud', owner: 'Sarah Chen', status: 'New', leadSource: 'Web' },
    { id: 'ln-l-11', name: 'Chloe Martin', title: 'VP Customer Experience', company: 'Maison Travel', owner: 'Carlos Reyes', status: 'Nurturing', leadSource: 'Event' },
    { id: 'ln-l-12', name: 'Samuel Okoro', title: 'Chief Technology Officer', company: 'Lagos Fintech', owner: 'Priya Patel', status: 'Qualified', leadSource: 'Referral' },
    { id: 'ln-l-13', name: 'Eva Horvat', title: 'Director of Supply Chain', company: 'Adriatic Goods', owner: 'Marcus Hill', status: 'Working', leadSource: 'Partner' },
    { id: 'ln-l-14', name: 'Chen Wei', title: 'Head of Product', company: 'Jade Commerce', owner: 'Sarah Chen', status: 'New', leadSource: 'Trade Show' },
    { id: 'ln-l-15', name: 'Olivia Bennett', title: 'VP Partnerships', company: 'Harbor Health', owner: 'Carlos Reyes', status: 'Nurturing', leadSource: 'Web' },
    { id: 'ln-l-16', name: 'Andrei Lupu', title: 'Head of IT Operations', company: 'Carpathian Utilities', owner: 'Priya Patel', status: 'New', leadSource: 'Referral' },
    { id: 'ln-l-17', name: 'Bianca Souza', title: 'Director of Growth', company: 'Salvador Payments', owner: 'Marcus Hill', status: 'Working', leadSource: 'Web' },
    { id: 'ln-l-18', name: 'Ethan Cole', title: 'VP Sales Operations', company: 'Cedar Ridge Insurance', owner: 'Sarah Chen', status: 'Qualified', leadSource: 'Partner' },
    { id: 'ln-l-19', name: 'Farida Nasser', title: 'Head of Digital Strategy', company: 'Aswan Retail Group', owner: 'Carlos Reyes', status: 'Nurturing', leadSource: 'Event' },
    { id: 'ln-l-20', name: 'Kenji Yamamoto', title: 'Procurement Director', company: 'Setouchi Shipping', owner: 'Priya Patel', status: 'Working', leadSource: 'Trade Show' },
    { id: 'ln-l-21', name: 'Hannah Berg', title: 'Chief Marketing Officer', company: 'Fjellstad Outdoor', owner: 'Marcus Hill', status: 'New', leadSource: 'Web' },
    { id: 'ln-l-22', name: 'Emeka Chukwu', title: 'Director of Field Service', company: 'Onitsha Industrial', owner: 'Sarah Chen', status: 'Unqualified', leadSource: 'Cold Call' },
    { id: 'ln-l-23', name: 'Valeria Moreno', title: 'VP Revenue Operations', company: 'Yucatan Resorts', owner: 'Carlos Reyes', status: 'Qualified', leadSource: 'Referral' },
    { id: 'ln-l-24', name: 'Sten Mikkelsen', title: 'Head of Supply Chain', company: 'Jutland Machinery', owner: 'Priya Patel', status: 'Working', leadSource: 'Partner' },
    { id: 'ln-l-25', name: 'Rina Sharma', title: 'Director of Customer Success', company: 'Deccan Software', owner: 'Marcus Hill', status: 'New', leadSource: 'Event' },
    { id: 'ln-l-26', name: 'Julien Caron', title: 'Chief Operating Officer', company: 'Loire Beverages', owner: 'Sarah Chen', status: 'Nurturing', leadSource: 'Web' },
    { id: 'ln-l-27', name: 'Thandiwe Moyo', title: 'Head of Partnerships', company: 'Zambezi Telecom', owner: 'Carlos Reyes', status: 'Qualified', leadSource: 'Referral' },
    { id: 'ln-l-28', name: 'Aaron Feldman', title: 'VP Product Strategy', company: 'Sierra Medical Devices', owner: 'Priya Patel', status: 'Working', leadSource: 'Trade Show' },
    { id: 'ln-l-29', name: 'Ingrid Solheim', title: 'Director of Ecommerce', company: 'Bergen Home Goods', owner: 'Marcus Hill', status: 'New', leadSource: 'Web' },
    { id: 'ln-l-30', name: 'Hugo Almeida', title: 'Head of Commercial Finance', company: 'Porto Logistics', owner: 'Sarah Chen', status: 'Unqualified', leadSource: 'Cold Call' },
    { id: 'ln-l-31', name: 'Sasha Ivanov', title: 'VP Engineering Operations', company: 'Ural Steelworks', owner: 'Carlos Reyes', status: 'Working', leadSource: 'Partner' },
    { id: 'ln-l-32', name: 'Naledi Mokoena', title: 'Chief Revenue Officer', company: 'Karoo Renewables', owner: 'Priya Patel', status: 'Qualified', leadSource: 'Event' },
    { id: 'ln-l-33', name: 'Tomasz Zielinski', title: 'Head of Data Platform', company: 'Silesia Analytics', owner: 'Marcus Hill', status: 'Nurturing', leadSource: 'Referral' },
    { id: 'ln-l-34', name: 'Aisha Bello', title: 'Director of Sales Strategy', company: 'Kano Agro Foods', owner: 'Sarah Chen', status: 'New', leadSource: 'Web' },
    { id: 'ln-l-35', name: 'Lars Jansen', title: 'VP Customer Operations', company: 'Zuiderzee Marine', owner: 'Carlos Reyes', status: 'Working', leadSource: 'Trade Show' }
];

const TICK_SUBKPIS = new Set(['meeting-booked', 'total-qualified', 'replied']);

// Segments are stamped once per scope so a record keeps the same KPI /
// sub-KPI bucket no matter which selection is active.
const CONTACT_POPULATION = assignMonitorSegments([
    ...getAllContacts(),
    ...ADDITIONAL_CONTACTS
]);
const LEAD_POPULATION = assignMonitorSegments([
    ...getAllLeads(),
    ...ADDITIONAL_LEADS
]);

function enrichRows(records, kpiId, subKpiId) {
    const isCompleted = kpiId === 'completed-outreach';
    const isError =
        kpiId === 'incomplete-outreach' && subKpiId === 'errors';
    const isPending = kpiId === 'active-outreach' && subKpiId === 'pending-outreach';
    const showReplyTick = isCompleted && TICK_SUBKPIS.has(subKpiId);

    return records.map((record, i) => {
        const last = LAST_OUTREACHES[i % LAST_OUTREACHES.length];
        const next = NEXT_OUTREACHES[i % NEXT_OUTREACHES.length];
        const reply = showReplyTick ? REPLY_TICK : REPLY_EMPTY;

        // Completed and Error rows have no next outreach.
        const hideNextOutreach = isCompleted || isError;
        const nextIcon = hideNextOutreach ? '' : next.icon;
        const nextText = hideNextOutreach ? '' : next.text;
        const showPriority = isPending;
        const priority = isPending ? next.priority : '';
        const scheduledDate = isPending ? next.scheduledDate : '';

        // Error rows show the error affordance on Last Outreach.
        // Records Assigned / Active without last outreach can still show a dash.
        const lastIcon = last.icon;
        const lastText = last.text;
        const showError = isError;

        return {
            ...record,
            nameUrl: '#',
            ownerUrl: '#',
            leadSource: record.leadSource ?? LEAD_SOURCES[i % LEAD_SOURCES.length],
            leadStatus: record.status ?? LEAD_STATUSES[i % LEAD_STATUSES.length],
            outreachesLabel: OUTREACH_COUNTS[i % OUTREACH_COUNTS.length],
            lastOutreachIcon: lastIcon,
            lastOutreachText: lastText,
            lastOutreachShowError: showError,
            lastOutreachErrorTitle: 'Email Error',
            lastOutreachErrorDate: ERROR_DATES[i % ERROR_DATES.length],
            lastOutreachErrorBody: ERROR_BODY,
            nextOutreachIcon: nextIcon,
            nextOutreachText: nextText,
            nextOutreachPriority: priority,
            nextOutreachScheduledDate: scheduledDate,
            nextOutreachShowPriority: showPriority,
            replyIcon: reply.icon,
            replyIconStyle: reply.iconStyle,
            replyText: reply.text,
            sentFrom: SENT_FROM[i % SENT_FROM.length]
        };
    });
}

export default class LeadNurturingAgentView extends LightningElement {
    @api statusFilter;

    _objectScope = 'contacts';
    _kpiId = 'active-outreach';
    _subKpiId = 'pending-outreach';

    @api
    get objectScope() {
        return this._objectScope;
    }
    set objectScope(value) {
        if (value === 'contacts' || value === 'leads') {
            this._objectScope = value;
            this._requestRows();
        }
    }

    @api
    get kpiId() {
        return this._kpiId;
    }
    set kpiId(value) {
        if (typeof value === 'string' && value) {
            this._kpiId = value;
            this._requestRows();
        }
    }

    @api
    get subKpiId() {
        return this._subKpiId;
    }
    set subKpiId(value) {
        this._subKpiId = value || null;
        this._requestRows();
    }

    columns = COLUMNS;

    /**
     * Mounts only the rows that fit the scroll viewport (plus a small
     * buffer) and grows as you scroll. `data` still carries the whole
     * filtered set, so counts, sorting, and scrolling are unaffected:
     * this only bounds how many rows exist in the DOM at once.
     *
     * `rowHeight` is left at the datatable default (30.5px), which
     * underestimates these rows. Underestimating renders a few more rows
     * than strictly needed, which is the safe direction: overestimating
     * would leave blank space below the last row until you scrolled.
     */
    renderConfig = { viewportRendering: true };

    _rows = [];
    _rowsKey = null;
    _pendingKey = null;
    _connected = false;

    connectedCallback() {
        this._rebuildRows();
        this._connected = true;
    }

    disconnectedCallback() {
        this._pendingKey = null;
    }

    _currentKey() {
        return `${this._objectScope}|${this._kpiId}|${this._subKpiId}`;
    }

    /**
     * Holds the current rows on screen for one frame so the KPI selection
     * can paint without the table rebuild in the same render cycle, then
     * swaps the rows in. There is no intermediate empty state: the old
     * table is visible right up to the moment the new one replaces it.
     * Rapid KPI clicks supersede each other, so only the final selection
     * is ever rendered.
     */
    _requestRows() {
        if (!this._connected) return;
        const key = this._currentKey();
        if (key === this._rowsKey) {
            // Back to what is already on screen. Cancel any pending swap.
            this._pendingKey = null;
            return;
        }
        if (key === this._pendingKey) return;
        this._pendingKey = key;

        afterNextPaint(() => {
            if (this._pendingKey !== key) return;
            this._pendingKey = null;
            this._rebuildRows();
        });
    }

    /**
     * Rebuilds `_rows` in place of a computing getter. The datatable
     * re-normalizes every cell whenever `data` changes identity, so the
     * template must read a stable array: a getter that filters or sorts
     * on each access hands the datatable a brand-new array on every
     * unrelated re-render. The key guard also drops the redundant
     * rebuild when Monitor sets kpiId and subKpiId in the same tick.
     */
    _rebuildRows() {
        const key = this._currentKey();
        if (key === this._rowsKey) return;
        this._rowsKey = key;

        const population =
            this._objectScope === 'leads' ? LEAD_POPULATION : CONTACT_POPULATION;
        const scoped = filterByMonitorSegment(
            population,
            this._kpiId,
            this._subKpiId
        );
        const enriched = enrichRows(scoped, this._kpiId, this._subKpiId);

        if (
            this._kpiId === 'active-outreach' &&
            this._subKpiId === 'pending-outreach'
        ) {
            // Pending Outreach groups High priority first while preserving
            // the original order within each priority group.
            enriched.sort((a, b) => {
                const aHigh = a.nextOutreachPriority === 'High' ? 0 : 1;
                const bHigh = b.nextOutreachPriority === 'High' ? 0 : 1;
                return aHigh - bHigh;
            });
        }
        this._rows = enriched;
    }

    get rows() {
        return this._rows;
    }

    handleRowAction(event) {
        event.stopPropagation();
    }

    handlePreview(event) {
        event.stopPropagation();
        const recordId = event.detail?.recordId;
        const row = this._rows.find((r) => r.id === recordId);
        if (!row) return;
        this.dispatchEvent(
            new CustomEvent('preview', {
                detail: { row },
                bubbles: true,
                composed: true
            })
        );
    }
}
