import { api } from 'lwc';
import LightningModal from 'lightning/modal';
import { getCurrentRoute, navigate } from '../../../router';

const ALL_USERS = [
    {
        id: 'u1',
        fullName: 'Chatter Expert',
        username: 'noreply@chatter.salesforce.com',
        profile: 'Standard User',
        role: '--',
    },
    {
        id: 'u2',
        fullName: 'OrgFarm EPIC',
        username: 'paras.maheshwari@salesforce.com',
        profile: 'System Administrator',
        role: '--',
    },
    {
        id: 'u3',
        fullName: 'Partner User',
        username: 'paras.maheshwari+001@salesforce.com',
        profile: 'Partner Community User',
        role: 'Eastern Sales',
    },
    {
        id: 'u4',
        fullName: 'Integration User',
        username: 'integration@salesforce.com',
        profile: 'Integration Profile',
        role: '--',
    },
    {
        id: 'u5',
        fullName: 'Security User',
        username: 'security@salesforce.com',
        profile: 'Standard User',
        role: '--',
    },
];

const RECENT_LIST_VIEWS = [
    { id: 'active-users', label: 'Active Users' },
    { id: 'all-users', label: 'All Users' },
    { id: 'recently-viewed', label: 'Recently Viewed (Pinned list)', pinned: true },
];

const OTHER_LIST_VIEWS = [
    { id: 'admin-users', label: 'Admin Users' },
];

export default class AddPartnerUsersEacModal extends LightningModal {
    @api featureId;
    @api variant;

    query = '';
    filter = 'all';
    selectedIds = new Set();

    get isPartnerConnectVariant() {
        return this.variant === 'partner-connect';
    }

    get tabLabel() {
        return this.isPartnerConnectVariant
            ? 'Sync Records for Partner Connect (2)'
            : 'Account Plans with Partners accounts (0)';
    }

    get bodyDescription() {
        return this.isPartnerConnectVariant
            ? 'Sync vendor records with a partner CRM.'
            : 'Allows partner users to view Account Plans.';
    }

    get licenseTitle() {
        return this.isPartnerConnectVariant
            ? 'Partner Connect'
            : 'Account Plan with Partners';
    }

    get licenseAvailable() {
        return this.isPartnerConnectVariant ? '8' : '98';
    }

    get licenseAssigned() {
        return '2';
    }

    _selectedListId = 'active-users';
    _listMenuOpen = false;
    _onDocClick = null;

    get selectedListLabel() {
        const all = [...RECENT_LIST_VIEWS, ...OTHER_LIST_VIEWS];
        const found = all.find((l) => l.id === this._selectedListId);
        return found ? found.label : 'Recently Viewed';
    }

    get isListMenuOpen() {
        return this._listMenuOpen;
    }

    get recentListsForRender() {
        return RECENT_LIST_VIEWS.map((l) => this._decorate(l));
    }

    get otherListsForRender() {
        return OTHER_LIST_VIEWS.map((l) => this._decorate(l));
    }

    _decorate(l) {
        const isActive = l.id === this._selectedListId;
        return {
            ...l,
            cssClass:
                'apu__lv-item' + (isActive ? ' apu__lv-item_active' : ''),
            showCheck: isActive || l.pinned,
        };
    }

    handleListToggle(event) {
        event.stopPropagation();
        this._listMenuOpen = !this._listMenuOpen;
    }

    handleListPick(event) {
        event.stopPropagation();
        const id = event.currentTarget?.dataset?.listId;
        if (id) this._selectedListId = id;
        this._listMenuOpen = false;
    }

    connectedCallback() {
        this._onDocClick = (event) => {
            if (!this._listMenuOpen) return;
            const path = event.composedPath ? event.composedPath() : [];
            const host = this.template.host || this;
            if (path.includes(host)) return;
            this._listMenuOpen = false;
        };
        document.addEventListener('click', this._onDocClick, true);
    }

    disconnectedCallback() {
        if (this._onDocClick) {
            document.removeEventListener('click', this._onDocClick, true);
            this._onDocClick = null;
        }
    }

    get filterOptions() {
        return [
            {
                value: 'all',
                label: 'All',
                checked: this.filter === 'all',
                inputId: 'apu-filter-all',
            },
            {
                value: 'assigned',
                label: 'Assigned (0)',
                checked: this.filter === 'assigned',
                inputId: 'apu-filter-assigned',
            },
        ];
    }

    get filteredUsers() {
        const q = this.query.trim().toLowerCase();
        return ALL_USERS.filter((u) => {
            if (!q) return true;
            return (
                u.fullName.toLowerCase().includes(q) ||
                u.username.toLowerCase().includes(q) ||
                u.profile.toLowerCase().includes(q) ||
                u.role.toLowerCase().includes(q)
            );
        }).map((u) => ({
            ...u,
            checked: this.selectedIds.has(u.id),
            rowClass: this.selectedIds.has(u.id)
                ? 'apu__tr apu__tr_checked'
                : 'apu__tr',
        }));
    }

    get itemCountLabel() {
        return `${ALL_USERS.length} items · Updated a few seconds ago`;
    }

    get isAssignDisabled() {
        return this.selectedIds.size === 0;
    }

    get assignButtonClass() {
        return this.isAssignDisabled
            ? 'apu__assign apu__assign_disabled'
            : 'apu__assign apu__assign_enabled';
    }

    get allChecked() {
        return (
            this.selectedIds.size > 0 &&
            this.selectedIds.size === ALL_USERS.length
        );
    }

    handleQueryChange(event) {
        this.query = event.target.value ?? '';
    }

    handleFilterChange(event) {
        this.filter = event.target.value;
    }

    handleRowToggle(event) {
        const id = event.currentTarget?.dataset?.userId;
        if (!id) return;
        const next = new Set(this.selectedIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        this.selectedIds = next;
    }

    handleSelectAll(event) {
        if (event.target.checked) {
            this.selectedIds = new Set(ALL_USERS.map((u) => u.id));
        } else {
            this.selectedIds = new Set();
        }
    }

    handleAssign() {
        if (this.isAssignDisabled) return;
    }

    handleGoToSetup() {
        let featureId = this.featureId;
        if (!featureId) {
            const route = getCurrentRoute?.();
            featureId = route?.params?.featureId;
        }
        this.close({ action: 'goToSetup' });
        if (featureId) {
            navigate(`/salesforce-go/feature/${featureId}/eac-setup`);
        } else {
            navigate('/salesforce-go/feature/calendar-sync-partner/eac-setup');
        }
    }

    handleDone() {
        this.close({
            action: 'done',
            data: {
                users: ALL_USERS.filter((u) => this.selectedIds.has(u.id)),
            },
        });
    }
}
