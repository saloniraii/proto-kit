import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-sessions-drawer — the left-hand session/history rail.
 *
 * DESIGN-ONLY / ROADMAP (vault 10-sessions-drawer-spec.md): in the 264 Figma,
 * not in core-264. Built prototype-forward and marked "Preview". Blueprint =
 * SLDS Left Rail / vertical-navigation. Strings + selection tokens are the
 * verbatim Figma values (get_variable_defs on node 285-36351).
 *
 * Expanded: New Chat action, "Recents" list of ui-coworker-session-item, sticky
 * footer (Feedback + Connections with "{n} more available"). Collapsed: a slim
 * rail with just the collapse/expand + New Chat icons.
 *
 * @api sessions  [{ id, title, isActive }]
 * @api selectedId  the active session id.
 * @api collapsed  rail vs panel.
 * @api connectionsAvailable  the "{n} more available" count (default 3).
 * Emits (bubbles+composed): togglecollapse, newchat, selectsession {id},
 * deletesession {id}, feedback, connections.
 */
export default class CoworkerSessionsDrawer extends LightningElement {
    @api sessions = [];
    @api selectedId;
    @api collapsed = false;
    @api connectionsAvailable = 3;
    @api showFeasibility = false;

    // Instant "Preview" tooltip — mouseenter/focus, no OS hover debounce (parity
    // with the feasibility + external-hop + preview badges).
    previewTipOpen = false;

    handlePreviewTipShow() {
        this.previewTipOpen = true;
    }
    handlePreviewTipHide() {
        this.previewTipOpen = false;
    }

    get feasibilityToggleClass() {
        return this.showFeasibility
            ? 'sessions-drawer__foot-row sessions-drawer__foot-row_on'
            : 'sessions-drawer__foot-row';
    }

    get feasibilityToggleLabel() {
        return this.showFeasibility ? 'Feasibility: on' : 'Feasibility';
    }

    get rootClass() {
        return this.collapsed
            ? 'sessions-drawer sessions-drawer_collapsed'
            : 'sessions-drawer';
    }

    get displaySessions() {
        return (this.sessions || []).map((s) => ({
            ...s,
            selected: s.id === this.selectedId,
        }));
    }

    get hasSessions() {
        return (this.sessions || []).length > 0;
    }

    get collapseIcon() {
        return this.collapsed ? 'utility:toggle_panel_right' : 'utility:toggle_panel_left';
    }

    get collapseTitle() {
        return this.collapsed ? 'Expand panel' : 'Collapse panel';
    }

    get connectionsMeta() {
        return `${this.connectionsAvailable} more available`;
    }

    handleToggleCollapse() {
        this.dispatchEvent(new CustomEvent('togglecollapse', { bubbles: true, composed: true }));
    }

    handleNewChat() {
        this.dispatchEvent(new CustomEvent('newchat', { bubbles: true, composed: true }));
    }

    handleSelect(event) {
        this.dispatchEvent(new CustomEvent('selectsession', {
            detail: { id: event.detail.id }, bubbles: true, composed: true,
        }));
    }

    handleDelete(event) {
        this.dispatchEvent(new CustomEvent('deletesession', {
            detail: { id: event.detail.id }, bubbles: true, composed: true,
        }));
    }

    handleFeedback() {
        this.dispatchEvent(new CustomEvent('feedback', { bubbles: true, composed: true }));
    }

    handleConnections() {
        this.dispatchEvent(new CustomEvent('connections', { bubbles: true, composed: true }));
    }

    handleToggleFeasibility() {
        this.dispatchEvent(new CustomEvent('togglefeasibility', { bubbles: true, composed: true }));
    }
}
