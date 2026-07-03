import { LightningElement, track } from 'lwc';
import { getSessions } from 'data/coworkerSessions';
import ManageConnectionsModal from 'ui/manageConnectionsModal';
import FeedbackModal from 'ui/feedbackModal';
import Toast from 'lightning/toast';
import { getMockSources } from 'data/mockSources';

/**
 * page-coworker — the full-page Agentforce Coworker route (the "conversational
 * OS" main-panel takeover). Now a STATEFUL 2-column layout: the left sessions
 * drawer (ui-coworker-sessions-drawer, a Preview/roadmap surface) + the
 * conversational well (ui-coworker-viewport).
 *
 * The page coordinates cross-cutting chrome: it owns session state (which
 * session is active, collapse) and routes BOTH the drawer footer and the
 * composer footer to the same Feedback / Manage Connections modals (their
 * events bubble+composed, so one set of handlers here serves both entry points).
 *
 * Grounds: real Coworker (SentOS) is a full-page routed takeover; the drawer is
 * design-only/roadmap (vault 10-sessions-drawer-spec.md) — reproduced here
 * prototype-forward and badged "Preview".
 */
export default class Coworker extends LightningElement {
    @track sessions = [];
    @track selectedSessionId;
    // Collapsed by default: onboarding is a focused, full-attention flow, so the
    // session/history rail starts as a slim icon rail (the user can expand it).
    // Shared-foundation default — flows to both look branches on rebase.
    @track drawerCollapsed = true;
    // Which session the well is showing: the live onboarding flow, a static
    // past-session transcript, or the generic "new chat" entrypoint stub.
    @track viewMode = 'onboarding'; // 'onboarding' | 'transcript' | 'newchat'
    @track activeTranscript = [];
    @track activeTitle = '';
    // "Show feasibility" grounding view — off by default (clean demo); when on,
    // each onboarding component carries its HXL-renderability badge.
    @track showFeasibility = false;

    connectedCallback() {
        this.sessions = getSessions();
        const active = this.sessions.find((s) => s.isActive) || this.sessions[0];
        this.selectedSessionId = active ? active.id : null;
    }

    get isOnboarding() {
        return this.viewMode === 'onboarding';
    }

    get isTranscript() {
        return this.viewMode === 'transcript';
    }

    get isNewChat() {
        return this.viewMode === 'newchat';
    }

    // -- drawer events -----------------------------------------------------
    handleToggleCollapse() {
        this.drawerCollapsed = !this.drawerCollapsed;
    }

    handleSelectSession(event) {
        const id = event.detail.id;
        this.selectedSessionId = id;
        const session = this.sessions.find((s) => s.id === id);
        if (!session) return;
        if (session.isActive) {
            this.viewMode = 'onboarding';
        } else {
            this.viewMode = 'transcript';
            this.activeTranscript = session.transcript || [];
            this.activeTitle = session.title;
        }
    }

    handleToggleFeasibility() {
        this.showFeasibility = !this.showFeasibility;
    }

    handleNewChat() {
        // Full well reset → a generally non-functional generic entrypoint stub
        // ("Hi, Carmen. What are you working on?"). Deselect any session.
        this.viewMode = 'newchat';
        this.selectedSessionId = null;
    }

    handleDeleteSession(event) {
        const id = event.detail.id;
        this.sessions = this.sessions.filter((s) => s.id !== id);
        if (this.selectedSessionId === id) {
            this.viewMode = 'newchat';
            this.selectedSessionId = null;
        }
        Toast.show({ label: 'Chat Deleted', variant: 'success' }, this);
    }

    // -- shared modals (drawer footer OR composer footer) ------------------
    handleManageConnections() {
        ManageConnectionsModal.open({ size: 'medium', sources: getMockSources() });
    }

    async handleFeedback() {
        const result = await FeedbackModal.open({ size: 'small', label: 'Share feedback' });
        if (result) {
            Toast.show({
                label: 'Feedback Received',
                message: 'We appreciate your feedback.',
                variant: 'success',
            }, this);
        }
    }
}
