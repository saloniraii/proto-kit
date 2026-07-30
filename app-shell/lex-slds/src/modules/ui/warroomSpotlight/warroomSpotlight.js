import { LightningElement, api } from 'lwc';

/**
 * ui-warroom-spotlight. Replaces the Leads panel once a person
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

const AGENT_LABEL = 'Agentforce Agent';

/** Clock time on a turn's byline, matching the transcript in Monitor. */
function clockLabel(ms) {
    return new Date(ms).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit'
    });
}

/**
 * How long the typing indicator sits before a turn lands. Scaled by the
 * length of what is about to appear, so a one-line acknowledgement does
 * not take as long to arrive as a two-option answer. The person is given
 * a longer floor than the agent, since a human is doing the typing.
 */
function thinkMs(turn) {
    const weight = turn.text.length + (turn.options || []).length * 60;
    return turn.isAgent
        ? Math.min(380 + weight * 7, 1400)
        : Math.min(560 + weight * 9, 1900);
}

/** Pause after a turn lands before the next speaker starts. */
const TURN_GAP_MS = 900;
/** Keep the completed exchange visible briefly before the live loop restarts. */
const LOOP_PAUSE_MS = 2600;

export default class WarroomSpotlight extends LightningElement {
    segments = [];
    activeTab = 'agent';
    /** "Active agents" is parked. Flip to true to bring the roster back. */
    showActiveAgents = false;
    /**
     * Turns carry no avatar. The thread is an agent's outbound and the reply
     * it drew, read as agent work rather than as a chat between two people,
     * and dropping the column gives the bubbles the width back. Flip to true
     * to put the bot and person marks back on each turn.
     */
    showTurnAvatars = false;

    /** Worded by the parent: back to the panel, or back to a metro. */
    @api backLabel = 'Back to leads';

    _spotlight = null;

    // Transcript playback. `turns` is the whole thread, `shownCount` is how
    // much of it has landed so far, and `typingClass` is set while the next
    // speaker is composing.
    turns = [];
    shownCount = 0;
    typingClass = '';
    _timers = [];
    _scrolledTo = -1;

    @api
    get spotlight() {
        return this._spotlight;
    }
    set spotlight(value) {
        const changed = value?.recordId !== this._spotlight?.recordId;
        this._spotlight = value || null;
        // Escalating rewrites the spotlight in place, and snapping the
        // reader back to the default tab mid-action would hide the result.
        if (changed) {
            this.activeTab = 'agent';
            this._resetTranscript();
        }
        this._buildSegments();
        this._buildTranscript();
        // The panel now opens on Agent Activity, so no tab click starts
        // the replay. Kick it off from here instead.
        if (changed && this.isAgentActivityActive) {
            this._playTranscript();
        }
    }

    disconnectedCallback() {
        this._clearTimers();
    }

    /**
     * Keeps the newest turn in view as the thread plays. Guarded on the
     * count so this only runs when something actually landed, not on every
     * unrelated rerender of the panel.
     */
    renderedCallback() {
        if (this._scrolledTo === this.shownCount) {
            return;
        }
        this._scrolledTo = this.shownCount;
        if (!this.shownCount) {
            return;
        }
        const rows = this.template.querySelectorAll('[data-turn]');
        const last = rows[rows.length - 1];
        if (last) {
            last.scrollIntoView({ block: 'nearest' });
        }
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
        this._clearTimers();
    }

    handleTabAgent() {
        this.activeTab = 'agent';
        this._playTranscript();
    }

    // --- Transcript ------------------------------------------------------

    get hasTranscript() {
        return this.turns.length > 0;
    }

    get visibleTurns() {
        return this.turns.slice(0, this.shownCount);
    }

    get isTyping() {
        return Boolean(this.typingClass);
    }

    /** Drops the avatar column out of the turn grid when it is parked. */
    get threadClass() {
        return this.showTurnAvatars
            ? 'warroom-spotlight__thread'
            : 'warroom-spotlight__thread warroom-spotlight__thread_bare';
    }

    /**
     * Dates the thread backwards from now, so the last turn always reads as
     * having just happened however long the panel has been open. Authored
     * gaps carry the spacing between turns.
     */
    _buildTranscript() {
        const raw = this._spotlight?.transcript || [];
        if (!raw.length) {
            this.turns = [];
            return;
        }
        const them = this._spotlight.name;
        const spanSec = raw.reduce((sum, turn) => sum + turn.gap, 0);
        const startedAt = Date.now() - spanSec * 1000;
        let elapsed = 0;

        this.turns = raw.map((turn, index) => {
            elapsed += turn.gap;
            const isAgent = turn.who === 'agent';
            const isLast = index === raw.length - 1;
            return {
                key: `turn-${index}`,
                isAgent,
                text: turn.text,
                options: turn.options || [],
                hasOptions: Boolean(turn.options && turn.options.length),
                sources: turn.sources || null,
                // The closing turn reports how fast it came back instead of
                // repeating the byline, which is the number a reviewer is
                // actually looking for on a handoff.
                byline:
                    isLast && turn.ms
                        ? `Responded in ${turn.ms} ms`
                        : `${isAgent ? AGENT_LABEL : them} · ${clockLabel(
                              startedAt + elapsed * 1000
                          )}`,
                rowClass: `warroom-spotlight__turn warroom-spotlight__turn_${turn.who}`,
                bubbleClass: `warroom-spotlight__bubble warroom-spotlight__bubble_${turn.who}`
            };
        });
    }

    /**
     * Starts with one visible message, then lands each remaining turn after
     * a typing pause. The exchange stays live by restarting after a short
     * hold on the completed thread.
     */
    _playTranscript() {
        this._resetTranscript();
        if (!this.turns.length) {
            return;
        }

        this.shownCount = 1;
        let at = TURN_GAP_MS;
        this.turns.slice(1).forEach((turn, offset) => {
            const index = offset + 1;
            this._timers.push(
                setTimeout(() => {
                    this.typingClass = turn.rowClass;
                }, at)
            );
            at += thinkMs(turn);
            this._timers.push(
                setTimeout(() => {
                    this.typingClass = '';
                    this.shownCount = index + 1;
                }, at)
            );
            at += TURN_GAP_MS;
        });

        if (this.turns.length > 1) {
            this._timers.push(
                setTimeout(() => {
                    if (this.isAgentActivityActive) {
                        this._playTranscript();
                    }
                }, at + LOOP_PAUSE_MS)
            );
        }
    }

    _resetTranscript() {
        this._clearTimers();
        this.shownCount = 0;
        this._scrolledTo = -1;
    }

    _clearTimers() {
        this._timers.forEach(clearTimeout);
        this._timers = [];
        this.typingClass = '';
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
