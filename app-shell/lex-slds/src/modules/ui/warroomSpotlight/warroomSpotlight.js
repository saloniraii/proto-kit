import { LightningElement, api } from 'lwc';

/**
 * ui-warroom-spotlight. Replaces the Conversations panel once a person
 * is selected, whether from that panel directly or from a metro's roster.
 *
 * The source prototype's panel was read-only, with a single back control.
 * This version carries the actions a seller would actually want at that
 * moment: escalate, pause the cadence, open the record. The parent card
 * owns the result of those actions, and also owns where the back button
 * goes, since it knows whether this person was reached through a roster.
 *
 * The chrome deliberately mirrors the Monitor tab's record panel: name
 * and a close control across the top, the same four attributes under it,
 * then Overview and Agent Activity. Someone who has opened a record from
 * the Monitor table should not have to relearn the panel because they
 * arrived from the map instead.
 */

// Score and fit map onto SLDS theme utilities rather than local colours,
// the same way the Monitor panel does it.
const SCORE_THEME = {
    'Hot 🔥': 'slds-theme_error',
    Active: 'slds-theme_success',
    Warm: 'slds-theme_warning',
    Cold: 'slds-badge_lightest'
};

const FIT_THEME = {
    'A+ 🚀': 'slds-theme_success',
    A: 'slds-theme_success',
    B: 'slds-theme_warning',
    C: 'slds-badge_lightest'
};

function badgeClass(theme) {
    return `slds-badge ${theme || 'slds-badge_lightest'} wsp-badge`;
}

export default class WarroomSpotlight extends LightningElement {
    segments = [];
    activeTab = 'overview';

    /** Worded by the parent: back to the panel, or back to a metro. */
    @api backLabel = 'Back to conversations';

    _spotlight = null;

    @api
    get spotlight() {
        return this._spotlight;
    }
    set spotlight(value) {
        const changed = value?.recordId !== this._spotlight?.recordId;
        this._spotlight = value || null;
        // Escalating rewrites the spotlight in place, and dropping the
        // reader back to Overview mid-action would hide the result.
        if (changed) {
            this.activeTab = 'overview';
        }
        this._buildSegments();
    }

    // --- Attributes ------------------------------------------------------

    get scoreClass() {
        return badgeClass(SCORE_THEME[this._spotlight?.signalScore]);
    }

    get fitClass() {
        return badgeClass(FIT_THEME[this._spotlight?.fit]);
    }

    get emailBadge() {
        return this._verification(this._spotlight?.emailVerified);
    }

    get phoneBadge() {
        return this._verification(this._spotlight?.phoneVerified);
    }

    _verification(verified) {
        return {
            verified: Boolean(verified),
            label: verified ? 'Verified' : 'Unverified',
            className: badgeClass(verified ? 'slds-theme_success' : 'slds-badge_lightest')
        };
    }

    /** What has come up in the thread, as opposed to where it has got to. */
    get topicTags() {
        return (this._spotlight?.signalLabels || []).map((label) => ({
            key: label,
            label
        }));
    }

    // --- Tabs ------------------------------------------------------------

    get isOverviewActive() {
        return this.activeTab === 'overview';
    }

    get isAgentActivityActive() {
        return this.activeTab === 'agent';
    }

    get overviewTabClass() {
        return this.isOverviewActive
            ? 'slds-tabs_default__item slds-is-active'
            : 'slds-tabs_default__item';
    }

    get agentTabClass() {
        return this.isAgentActivityActive
            ? 'slds-tabs_default__item slds-is-active'
            : 'slds-tabs_default__item';
    }

    get overviewTabIndex() {
        return this.isOverviewActive ? '0' : '-1';
    }

    get agentTabIndex() {
        return this.isAgentActivityActive ? '0' : '-1';
    }

    handleTabOverview() {
        this.activeTab = 'overview';
    }

    handleTabAgent() {
        this.activeTab = 'agent';
    }

    // --- Content ---------------------------------------------------------

    get agents() {
        return (this._spotlight?.agents || []).map((agent) => ({
            ...agent,
            dotClass: `warroom-spotlight__agent-dot warroom-spotlight__agent-dot_${agent.tone}`
        }));
    }

    get activity() {
        return (this._spotlight?.activity || []).map((row) => ({
            ...row,
            kindClass: `warroom-spotlight__activity-dot warroom-spotlight__activity-dot_${row.kind}`
        }));
    }

    /** Person accounts have no employer, so the title stands alone. */
    get identityRole() {
        if (!this._spotlight) {
            return '';
        }
        const { org, title } = this._spotlight;
        return org ? `${org} · ${title}` : title;
    }

    get identityMeta() {
        if (!this._spotlight) {
            return '';
        }
        return `${this._spotlight.city} · ${this._spotlight.value} open`;
    }

    get escalateLabel() {
        return this._spotlight?.escalated ? 'Escalated to seller' : 'Escalate to seller';
    }

    get escalateDisabled() {
        return Boolean(this._spotlight?.escalated);
    }

    get pauseLabel() {
        return this._spotlight?.paused ? 'Cadence paused' : 'Pause cadence';
    }

    get pauseDisabled() {
        return Boolean(this._spotlight?.paused);
    }

    /**
     * The cadence bar is one segment per step, filled up to the step the
     * account has reached. Built here rather than in the template because
     * LWC cannot iterate a number.
     */
    _buildSegments() {
        const cadence = this._spotlight?.cadence;
        if (!cadence) {
            this.segments = [];
            return;
        }
        this.segments = Array.from({ length: cadence.total }, (unused, index) => ({
            key: `seg-${index}`,
            segmentClass:
                index < cadence.current
                    ? 'warroom-spotlight__segment warroom-spotlight__segment_filled'
                    : 'warroom-spotlight__segment'
        }));
    }

    handleBack() {
        this.dispatchEvent(new CustomEvent('spotlightback', { bubbles: true, composed: true }));
    }

    handleAction(event) {
        this.dispatchEvent(
            new CustomEvent('warroomaction', {
                detail: {
                    action: event.currentTarget.dataset.action,
                    recordId: this._spotlight?.recordId
                },
                bubbles: true,
                composed: true
            })
        );
    }
}
