import { LightningElement, track } from 'lwc';
import { getUpcomingCalls, getRecordedCalls, getCollections } from 'data/calls';
import CollectionModal from 'ui/collectionModal';
import MappingModal from 'ui/mappingModal';
import NotetakerModal from 'ui/notetakerModal';

const COMPANY_VIEW_CAP = 25;

export default class CallLibrary extends LightningElement {
    @track activeTab = 'upcoming';
    @track activeKpi = 'today';
    @track activeRecordedKpi = 'my';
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
        if (this.activeKpi === 'weekly') return rows.filter((c) => c.isThisWeek);
        if (this.activeKpi === 'attention') return rows.filter((c) => c.needsAttention);
        return rows;
    }

    get todaysCallsCount() {
        return this.upcomingCalls.filter((c) => c.isToday).length;
    }

    get weeklyCallsCount() {
        return this.upcomingCalls.filter((c) => c.isThisWeek).length;
    }

    get needsAttentionCount() {
        return this.upcomingCalls.filter((c) => c.needsAttention).length;
    }

    get isTodayActive() {
        return this.activeKpi === 'today';
    }

    get isWeeklyActive() {
        return this.activeKpi === 'weekly';
    }

    get isAttentionActive() {
        return this.activeKpi === 'attention';
    }

    get todayKpiClass() {
        return this.kpiClassFor(this.isTodayActive);
    }

    get weeklyKpiClass() {
        return this.kpiClassFor(this.isWeeklyActive);
    }

    get attentionKpiClass() {
        return this.kpiClassFor(this.isAttentionActive);
    }

    handleKpiClick(event) {
        this.activeKpi = event.currentTarget.dataset.kpi;
    }

    // ---------- Recorded KPI filter ----------
    // Nested supersets: My ⊂ Team ⊂ Company.

    get visibleRecordedCalls() {
        const rows = this.recordedCalls;
        if (this.activeRecordedKpi === 'my') {
            return rows.filter((c) => c.scope === 'my');
        }
        if (this.activeRecordedKpi === 'team') {
            return rows.filter((c) => c.scope === 'my' || c.scope === 'team');
        }
        // company — show everything, capped while pagination is unbuilt
        return rows.slice(0, COMPANY_VIEW_CAP);
    }

    get recordedMyCount() {
        return this.recordedCalls.filter((c) => c.scope === 'my').length;
    }

    get recordedTeamCount() {
        return this.recordedCalls.filter((c) => c.scope === 'my' || c.scope === 'team').length;
    }

    get recordedCompanyCount() {
        return this.recordedCalls.length;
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
        const base = 'slds-p-vertical_small slds-p-horizontal_small slds-m-vertical_none slds-text-heading_xsmall kpiElementDiv';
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
        }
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
        const apply = (call) =>
            call.id === callId
                ? { ...call, ...patch, needsMapping: false, mappingUncertain: false }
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
