import { LightningElement, track } from 'lwc';
import Toast from 'lightning/toast';
import { getUpcomingCalls, getRecordedCalls, getCollections } from 'data/calls';
import CollectionModal from 'ui/collectionModal';
import MappingModal from 'ui/mappingModal';
import NotetakerModal from 'ui/notetakerModal';

const COMPANY_VIEW_CAP = 25;

export default class CallLibrary extends LightningElement {
    @track activeTab = 'upcoming';
    @track activeKpi = 'all';
    @track activeRecordedKpi = 'my';
    @track upcomingDayRange = '5';
    @track recordedDateRange = 'today';
    @track upcomingCalls = [];
    @track recordedCalls = [];
    @track collections = [];
    @track activeCollectionId = null;

    connectedCallback() {
        this.upcomingCalls = getUpcomingCalls();
        this.recordedCalls = getRecordedCalls();
        this.collections = getCollections();
        if (this.collections.length && !this.activeCollectionId) {
            this.activeCollectionId = this.collections[0].id;
        }
    }

    // ---------- Upcoming KPI filter ----------

    get visibleCalls() {
        const rows = this.upcomingCalls;
        if (this.activeKpi === 'today') return rows.filter((c) => c.isToday);
        if (this.activeKpi === 'attention') return rows.filter((c) => c.needsAttention);
        return rows; // 'all'
    }

    get allCallsCount() {
        return this.upcomingCalls.length;
    }

    get todaysCallsCount() {
        return this.upcomingCalls.filter((c) => c.isToday).length;
    }

    get needsAttentionCount() {
        return this.upcomingCalls.filter((c) => c.needsAttention).length;
    }

    get isAllActive() {
        return this.activeKpi === 'all';
    }

    get isTodayActive() {
        return this.activeKpi === 'today';
    }

    get isAttentionActive() {
        return this.activeKpi === 'attention';
    }

    get allKpiClass() {
        return this.kpiClassFor(this.isAllActive);
    }

    get todayKpiClass() {
        return this.kpiClassFor(this.isTodayActive);
    }

    get attentionKpiClass() {
        return this.kpiClassFor(this.isAttentionActive);
    }

    handleKpiClick(event) {
        this.activeKpi = event.currentTarget.dataset.kpi;
    }

    // Empty-state copy for the Upcoming table, varying by active KPI. "All" and
    // "Today" share the "wide open schedule" framing (no calls scheduled);
    // "Needs Attention" flips to a success message (nothing left to resolve).
    get upcomingEmptyHeading() {
        return this.activeKpi === 'attention'
            ? "You're all caught up"
            : 'Your schedule is wide open';
    }

    get upcomingEmptyBody() {
        return this.activeKpi === 'attention'
            ? 'No calls need your attention right now.'
            : "You don't have any upcoming calls on the calendar right now.";
    }

    // Day-range picklist for Upcoming Calls. Upcoming meetings all fall within
    // today → 5 days out, so 5 Days is the only (default) option for now.
    // Disabled until the PRD confirms whether additional ranges belong here.
    get upcomingDayRangeOptions() {
        return [{ label: '5 Days', value: '5' }];
    }

    handleUpcomingDayRangeChange(event) {
        this.upcomingDayRange = event.detail.value;
    }

    // ---------- Recorded Date Range picklist ----------
    // Filters recorded calls by recency (daysAgo). This is the OUTER filter:
    // the scope KPI tiles count and the table both operate on the date-ranged
    // set, so the tiles and the visible rows always agree.
    get recordedDateRangeOptions() {
        return [
            { label: 'Today', value: 'today' },
            { label: 'Last 7 Days', value: '7' },
            { label: 'Last 30 Days', value: '30' }
        ];
    }

    handleRecordedDateRangeChange(event) {
        this.recordedDateRange = event.detail.value;
    }

    // Recorded calls within the selected date range. "Today" = daysAgo 0;
    // "Last 7 Days" / "Last 30 Days" are inclusive of today (daysAgo <= 6 / 29).
    get dateRangedRecordedCalls() {
        const maxDaysAgo =
            this.recordedDateRange === '7'
                ? 6
                : this.recordedDateRange === '30'
                ? 29
                : 0;
        return this.recordedCalls.filter((c) => c.daysAgo <= maxDaysAgo);
    }

    // ---------- Recorded KPI filter ----------
    // Nested supersets: My ⊂ Team ⊂ Company, applied within the date range.

    get visibleRecordedCalls() {
        const rows = this.dateRangedRecordedCalls;
        if (this.activeRecordedKpi === 'my') {
            return rows.filter((c) => c.scope === 'my');
        }
        if (this.activeRecordedKpi === 'team') {
            return rows.filter((c) => c.scope === 'my' || c.scope === 'team');
        }
        // company — show everything in range, capped while pagination is unbuilt
        return rows.slice(0, COMPANY_VIEW_CAP);
    }

    get recordedMyCount() {
        return this.dateRangedRecordedCalls.filter((c) => c.scope === 'my').length;
    }

    get recordedTeamCount() {
        return this.dateRangedRecordedCalls.filter(
            (c) => c.scope === 'my' || c.scope === 'team'
        ).length;
    }

    get recordedCompanyCount() {
        return this.dateRangedRecordedCalls.length;
    }

    get isRecordedMyActive() {
        return this.activeRecordedKpi === 'my';
    }

    get isRecordedTeamActive() {
        return this.activeRecordedKpi === 'team';
    }

    get isRecordedCompanyActive() {
        return this.activeRecordedKpi === 'company';
    }

    get recordedMyKpiClass() {
        return this.kpiClassFor(this.isRecordedMyActive);
    }

    get recordedTeamKpiClass() {
        return this.kpiClassFor(this.isRecordedTeamActive);
    }

    get recordedCompanyKpiClass() {
        return this.kpiClassFor(this.isRecordedCompanyActive);
    }

    handleRecordedKpiClick(event) {
        this.activeRecordedKpi = event.currentTarget.dataset.kpi;
    }

    kpiClassFor(isActive) {
        // Padding/gap/height live in .kpiElementDiv now (Figma tile spec).
        const base = 'kpiElementDiv';
        return isActive ? `${base} active` : `${base} inactive`;
    }

    // ---------- Collections ----------

    get collectionListItems() {
        return this.collections.map((c) => ({
            id: c.id,
            name: c.name,
            iconColor: c.iconColor
        }));
    }

    get activeCollection() {
        return this.collections.find((c) => c.id === this.activeCollectionId);
    }

    get visibleCollectionCalls() {
        return this.activeCollection ? this.activeCollection.calls : [];
    }

    handleCollectionSelect(event) {
        this.activeCollectionId = event.detail.id;
    }

    async handleCollectionEdit(event) {
        const id = event.detail.id;
        const collection = this.collections.find((c) => c.id === id);
        if (!collection) return;
        const result = await CollectionModal.open({
            size: 'small',
            label: 'Edit collection',
            mode: 'edit',
            collection
        });
        if (result) {
            this.applyModalResult(result, 'edit');
        }
    }

    async handleNewCollection() {
        const result = await CollectionModal.open({
            size: 'small',
            label: 'New collection',
            mode: 'create'
        });
        if (result) {
            this.applyModalResult(result, 'create');
        }
    }

    applyModalResult(result, mode) {
        const { id, name, iconColor } = result;
        if (mode === 'edit' && id) {
            this.collections = this.collections.map((c) =>
                c.id === id ? { ...c, name, iconColor } : c
            );
        } else {
            const newCollection = {
                id: `col-${Date.now()}`,
                name,
                iconColor,
                calls: []
            };
            this.collections = [...this.collections, newCollection];
            this.activeCollectionId = newCollection.id;
        }
    }

    // ---------- Tabs ----------

    get isUpcomingActive() {
        return this.activeTab === 'upcoming';
    }

    get isRecordedActive() {
        return this.activeTab === 'recorded';
    }

    get isCollectionsActive() {
        return this.activeTab === 'collections';
    }

    get upcomingTabClass() {
        return this.tabClassFor(this.isUpcomingActive);
    }

    get recordedTabClass() {
        return this.tabClassFor(this.isRecordedActive);
    }

    get collectionsTabClass() {
        return this.tabClassFor(this.isCollectionsActive);
    }

    tabClassFor(isActive) {
        return isActive
            ? 'tabButton tabButtonActive slds-tabs_default__item slds-is-active'
            : 'tabButton slds-tabs_default__item';
    }

    handleTabClick(event) {
        this.activeTab = event.currentTarget.dataset.tab;
    }

    // ---------- Record mapping ----------
    // The mapping-status popover in the Related To column bubbles a
    // `mappingaction` event with { action, callId }:
    //   'map'         → no record mapped yet → open the picker empty
    //   'change'      → low-confidence match → open the picker prefilled
    //   'looks-right' → user confirms the match → just clear the warning
    async handleMappingAction(event) {
        const { action, callId } = event.detail;

        if (action === 'looks-right') {
            this.updateCallMapping(callId, {});
            // Confirming the suggested mapping as-is → "Confirmed".
            this.showMappingToast('Relationship Mapping Confirmed');
            return;
        }

        const call = this.findCallById(callId);
        const result = await MappingModal.open({
            size: 'small',
            label: 'Call Related To',
            mode: action === 'change' ? 'change' : 'map',
            currentRelatedTo: call && call.relatedTo ? call.relatedTo.label : ''
        });
        if (result) {
            this.updateCallMapping(callId, { relatedTo: result.relatedTo });
            // Actively relating a call — first-time (map) or changing the
            // record (change) → "Done".
            this.showMappingToast('Relationship Mapping Done');
        }
    }

    // Success toast confirming a relationship-mapping action. Single-line
    // success blueprint (Figma 18691-192213 / 18691-209240): label only, no
    // body. The label differs by action — see call sites above.
    showMappingToast(label) {
        Toast.show(
            {
                label,
                variant: 'success',
                mode: 'dismissible'
            },
            this
        );
    }

    findCallById(callId) {
        return (
            this.upcomingCalls.find((c) => c.id === callId) ||
            this.recordedCalls.find((c) => c.id === callId) ||
            this.collectionCallById(callId)
        );
    }

    collectionCallById(callId) {
        for (const col of this.collections) {
            const found = (col.calls || []).find((c) => c.id === callId);
            if (found) return found;
        }
        return undefined;
    }

    // Apply a mapping change immutably across whichever list holds the call,
    // clearing both mapping flags so the badge/warning resolves. Passing an
    // empty patch (Looks Right) just clears the flags.
    updateCallMapping(callId, patch) {
        // Resolving a mapping clears all three attention flags in lockstep:
        // needsMapping/mappingUncertain drive the Related To badge, and
        // needsAttention drives the "Needs attention" KPI count — leaving it set
        // would keep the tile counter stale after the user acts on the call.
        const apply = (call) =>
            call.id === callId
                ? {
                      ...call,
                      ...patch,
                      needsMapping: false,
                      mappingUncertain: false,
                      needsAttention: false
                  }
                : call;

        this.upcomingCalls = this.upcomingCalls.map(apply);
        this.recordedCalls = this.recordedCalls.map(apply);
        this.collections = this.collections.map((col) => ({
            ...col,
            calls: (col.calls || []).map(apply)
        }));
    }

    // ---------- Header actions (no-op stubs) ----------

    // Page-level CTA: launch the Invite Notetaker modal with no prefill.
    handleInviteNotetaker() {
        NotetakerModal.open({
            size: 'small',
            label: 'Invite Notetaker'
        });
    }

    // Demo attendees prefilled into the modal when Invite Notetaker is
    // launched from the In Progress Call banner.
    get bannerParticipantEmails() {
        return ['ryan.fox@vandelay.com', 'elaine.benes@vandelay.com'];
    }

    // From the In Progress Call banner (not-recording state): launch the
    // modal prepopulated with the current call's details.
    handleBannerInviteNotetaker(event) {
        const { meetingLink, meetingTitle, participants } = event.detail || {};
        NotetakerModal.open({
            size: 'small',
            label: 'Invite Notetaker',
            meetingLink,
            meetingTitle,
            participants
        });
    }

    handleUploadCall() {}
    handleJoinCall() {}
    handleSearchChange() {}
    handleFilterClick() {}
}
