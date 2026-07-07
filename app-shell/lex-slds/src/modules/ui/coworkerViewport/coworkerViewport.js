import { LightningElement, api } from 'lwc';
import { getPersona } from 'data/persona';
import { createEngine } from 'data/onboardingEngine';
import { TIMING, COPY } from 'data/coworkerScript';
import ManageConnectionsModal from 'ui/manageConnectionsModal';
import FeedbackModal from 'ui/feedbackModal';
import Toast from 'lightning/toast';
import { getMockSources } from 'data/mockSources';
import { TypewriterService } from 'data/typewriterService';
import { getToolCallsForStep } from 'data/coworkerToolCalls';
import { getChartFixture, getRecordDraftFixture } from 'data/coworkerPreviewCards';
import { getLandingGreeting, getPromptCategories } from 'data/coworkerLanding';
import { getIntake, getDiagnosticQuestion, DIAGNOSTIC_QUESTION_COUNT } from 'data/coworkerOnboarding';
import { persistUserContext, getUserContextCallout } from 'data/coworkerUserContext';
import { getRecommendation } from 'data/coworkerRecommendation';
import { getWrapUp } from 'data/coworkerWrapUp';
import { getFeasibility } from 'data/coworkerFeasibility';
import { assetUrl } from 'data/assetUrl';

/**
 * ui-coworker-viewport — the reproduced Agentforce Coworker (SentOS) single
 * conversational well, hosting the agentic onboarding cold-start flow.
 *
 * It is a TIMED BEAT SEQUENCER over the deterministic onboarding engine
 * (data/onboardingEngine). The engine returns *what* happens; this component
 * owns *time* — playing agent turns with typing indicators, driving the
 * simulated headless-skill execution phases, and re-deriving the plan card from
 * the engine after each advance. Single-well design (Path B): plan/steps/
 * payoffs are first-class conversational elements (no dual pane).
 *
 * Grounding: codesearch-coworker-264 (SentOS layoutAgent/chat), 03 §3 flow,
 * 03 §8 design-review changes (collapsible plan, visible execution boundary,
 * visible edges, persona read/write, off-script/skip, recalibrated timing).
 */

// DEMO_SPEED multiplier — presenter tuning (§8.6). 1 = grounded timings; <1 faster.
const DEMO_SPEED = 0.85;
const ms = (t) => Math.round(t * DEMO_SPEED);

export default class CoworkerViewport extends LightningElement {
    // Onboarding auto-fires straight into the chat well (renderedCallback), so
    // 'chat' is the default — there is no passive landing gate for onboarding.
    // (The Ask-home entrypoint lives on "+ New Session" / newchat mode.)
    phase = 'chat'; // 'landing' | 'chat'
    transitioning = false;

    /**
     * View mode, set by the stateful page-coworker parent:
     *  - 'onboarding' (default): the live onboarding beat-sequencer.
     *  - 'transcript': render a static past-session transcript (read-only).
     *  - 'newchat': the generic "What are you working on?" entrypoint stub
     *    (a New-Chat reset; generally non-functional).
     */
    @api viewMode = 'onboarding';
    @api transcript = [];
    @api sessionTitle = '';
    // When true, the "show feasibility" grounding view is on: each onboarding
    // component carries its HXL-renderability badge (data/coworkerFeasibility).
    @api showFeasibility = false;

    persona;
    engine;
    leadRec;

    // Transcript of raw message records. Each: { id, kind, ... }.
    // kind ∈ 'msg' | 'typing' | 'thinking' | 'plan' | 'step' | 'payoff' | 'chips'
    _records = [];

    // Composer state.
    composerDisabled = false;
    recommendations = [];
    loadingRecommendations = false;

    _seq = 0;
    _timers = [];
    _started = false;
    _planMsgId = null; // id of the live plan message (re-rendered in place)
    _personaContextShown = false;

    // -- lifecycle ---------------------------------------------------------
    connectedCallback() {
        this.persona = getPersona();
        this.engine = createEngine(this.persona);
        this.leadRec = this.engine.getLeadRecommendation();
    }

    /**
     * Auto-fire the onboarding interview. Onboarding is the INITIAL session for
     * a new user / new org: it does NOT passively ask "what do you want to do?"
     * — it immediately inits and fires the scripted onboarding interview. We
     * trigger from renderedCallback (not connectedCallback) because page-coworker
     * keeps ONE persistent viewport instance and only flips its view-mode
     * attribute, so this must fire on the first render where we're in onboarding
     * mode — whether that's initial load or navigating back from another session.
     * The `_started` guard makes it run exactly once. (The passive Ask-home
     * entrypoint is "+ New Session" / viewMode 'newchat' — never auto-fires.)
     */
    renderedCallback() {
        if (this.isOnboardingMode && !this._started) {
            this.phase = 'chat';
            this._presentIntake();
        }
    }

    disconnectedCallback() {
        this._clearTimers();
        // Tear down any in-flight streaming service so it can't fire onUpdate
        // after the component is gone.
        if (this._typewriter) {
            this._typewriter.destroy();
            this._typewriter = null;
        }
    }

    _clearTimers() {
        this._timers.forEach((t) => clearTimeout(t));
        this._timers = [];
    }

    /** True when the user has asked for reduced motion — skip token streaming. */
    get _prefersReducedMotion() {
        return typeof window !== 'undefined'
            && window.matchMedia
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    _after(delay, fn) {
        const t = setTimeout(fn, ms(delay));
        this._timers.push(t);
        return t;
    }

    // -- view mode (set by page-coworker) ----------------------------------
    get isOnboardingMode() {
        return this.viewMode !== 'transcript' && this.viewMode !== 'newchat';
    }
    get isTranscriptMode() {
        return this.viewMode === 'transcript';
    }
    get isNewChatMode() {
        return this.viewMode === 'newchat';
    }

    /** Decorated static transcript rows for read-only past sessions. */
    get transcriptRows() {
        return (this.transcript || []).map((t, i) => ({
            id: `t-${i}`,
            role: t.role,
            text: t.text,
            isAgent: t.role === 'agent',
            isUser: t.role === 'user',
        }));
    }

    // -- landing (onboarding mode) -----------------------------------------
    get isLanding() {
        return this.phase === 'landing';
    }
    get isChat() {
        return this.phase === 'chat';
    }
    get userFirstName() {
        return this.persona?.user?.firstName ?? 'there';
    }
    get greeting() {
        return COPY.greeting;
    }
    get landingClass() {
        return this.transitioning ? 'coworker-landing coworker-landing_out' : 'coworker-landing';
    }

    /** Persona facts as context chips (§8.3 persona read made visible). */
    get personaChips() {
        const u = this.persona?.user;
        if (!u) return [];
        return [
            { id: 'pc-role', label: `${u.roleLabel}`, iconName: 'utility:user' },
            { id: 'pc-edition', label: `${u.org.edition} trial`, iconName: 'utility:trail' },
            { id: 'pc-provider', label: u.emailProviderLabel, iconName: 'utility:email' },
            { id: 'pc-cold', label: 'Nothing connected yet', iconName: 'utility:warning' },
        ];
    }

    get suggestedPrompts() {
        return (this.persona?.recommendedNext ?? []).map((r) => ({
            id: r.id,
            label: r.title,
            value: r.goal,
            iconName: r.iconName,
        }));
    }

    // -- Ask-home landing (SentOS chatLandingPage) -------------------------
    // One of 3 rotating greeting variations, chosen once on mount and held so it
    // doesn't reshuffle on every re-render. Math.random is unavailable in this
    // runtime, so we derive a stable index from the user's name length.
    get _greetingIndex() {
        const n = (this.userFirstName || '').length;
        return n % 3;
    }
    get _greeting() {
        return getLandingGreeting(this.userFirstName, this._greetingIndex);
    }
    get landingTitle() {
        return this._greeting.title;
    }
    get landingSubtitle() {
        return this._greeting.subtitle;
    }
    get landingPlaceholder() {
        return this._greeting.placeholder;
    }

    /** The 3 prompt-category dropdown menus (Find / Catch Up / Plan). */
    get promptCategories() {
        return getPromptCategories();
    }

    /**
     * Connected data sources for the composer footer. Grounded in SentOS
     * sentos_results/connectedSourcesList (p4/262-patch): the footer renders a
     * brand SVG per source via <img src={themeInfo.iconUrl}>, NOT a utility
     * glyph — and it only shows sources that are actually connected
     * (authenticated), capped at 5. We derive from the SAME getMockSources()
     * fixture the Manage Connections modal uses, so the footer and the modal it
     * opens never disagree about what a source looks like.
     */
    get connectedSources() {
        return getMockSources()
            .filter((s) => s.authenticated)
            .slice(0, 5)
            .map((s) => ({
                apiName: s.apiName,
                label: s.label,
                iconUrl: assetUrl(s.iconUrl), // BASE_URL-resolved (dev "/" + gh-pages "./")
                iconName: s.iconName,
            }));
    }

    handleLandingStart(event) {
        const value = event?.currentTarget?.dataset?.value ?? this.leadRec?.goal;
        this._enterChatWith(value);
    }

    /** Composer send from the Ask-home entrypoint. */
    handleLandingSend(event) {
        this._enterChatWith(event?.detail?.value || this.leadRec?.goal);
    }

    /** A prompt-category menu item was selected on the Ask-home entrypoint. */
    handlePromptSelect(event) {
        this._enterChatWith(event?.detail?.value || this.leadRec?.goal);
    }

    /**
     * Ask-home entry. This affordance lives on "+ New Session" (newchat mode),
     * which is a generally non-functional recreation of the default entrypoint —
     * so it does NOT launch the scripted onboarding arc. It's inert by design
     * (the onboarding session auto-fires on its own; New Session is the stub).
     * Kept as a hook so the composer/menus are wired without dead handlers.
     */
    _enterChatWith(openingText) {
        // Intentionally inert in newchat mode (see method doc). If a future
        // non-onboarding conversation flow is added, branch it here.
        void openingText;
    }

    /**
     * Decorated transcript for the template (LWC can't call expressions, so we
     * expose kind-booleans per message). Reassigning _records drives reactivity.
     */
    get messages() {
        // The id of the LAST agent text message — only it shows the
        // Like/Dislike/Copy action row (matches Coworker: actions on the most
        // recent response, not every message).
        let lastAgentMsgId = null;
        for (const m of this._records) {
            if (m.kind === 'msg' && m.role === 'agent') lastAgentMsgId = m.id;
        }
        return this._records.map((m) => ({
            ...m,
            isMsg: m.kind === 'msg',
            isAgentMsg: m.kind === 'msg' && m.role === 'agent' && m.id === lastAgentMsgId,
            isTyping: m.kind === 'typing',
            isThinking: m.kind === 'thinking',
            isIntake: m.kind === 'intake',
            isDiagnostic: m.kind === 'diagnostic',
            isContextCallout: m.kind === 'contextcallout',
            isRecommendation: m.kind === 'recommendation',
            isToolBatch: m.kind === 'toolbatch',
            isPlan: m.kind === 'plan',
            isStep: m.kind === 'step',
            isPayoff: m.kind === 'payoff',
            isTeamCard: m.kind === 'teamcard',
            isWrap: m.kind === 'wrap',
            isExternalHop: m.kind === 'externalhop',
            isSyncSettings: m.kind === 'syncsettings',
            isChart: m.kind === 'chart',
            isRecordDraft: m.kind === 'recorddraft',
            // Feasibility badge (grounding view only) — resolve the record to its
            // catalogue component key (vault 14 / data/coworkerFeasibility).
            feasibility: this.showFeasibility ? this._feasibilityFor(m) : null,
        }));
    }

    /** Map a record to its feasibility catalogue entry (or null). */
    _feasibilityFor(m) {
        const kind = m.kind;
        // A Learn step that carries a `media` descriptor renders the poster + link
        // media beat inside the step card → badge it as the media-preview pattern.
        if (kind === 'step' && m.step && m.step.media) {
            return getFeasibility('mediaPreview');
        }
        const KEY_BY_KIND = {
            intake: 'goalCard',
            diagnostic: 'diagnostic',
            contextcallout: 'contextCallout',
            recommendation: 'recommendationCard',
            toolbatch: 'toolRowBatch',
            plan: 'planStepper',
            teamcard: 'teamRoster',
            wrap: 'whatNextCards',
            syncsettings: 'agendaCard',
            chart: 'chartCard',
            recorddraft: 'recordDraftCard',
        };
        const key = KEY_BY_KIND[kind];
        return key ? getFeasibility(key) : null;
    }

    // -- message helpers (LWC reactivity: reassign the array) --------------
    _push(msg) {
        const id = `m-${this._seq++}`;
        this._records = [...this._records, { id, ...msg }];
        this._scrollSoon();
        return id;
    }

    _replace(id, patch) {
        this._records = this._records.map((m) => (m.id === id ? { ...m, ...patch } : m));
    }

    _remove(id) {
        this._records = this._records.filter((m) => m.id !== id);
    }

    _scrollSoon() {
        this._after(TIMING.AUTOSCROLL_DEBOUNCE_MS, () => {
            const body = this.refs?.body;
            if (body) body.scrollTop = body.scrollHeight;
        });
    }

    /**
     * Post an agent text turn after a typing indicator, then STREAM the text in
     * token-by-token (SentOS TypewriterService idiom). Chains `done` once the
     * stream finishes.
     *
     * The typing indicator models pre-token latency (server thinking before the
     * first token); the typewriter models token arrival. On reduced-motion we
     * skip straight to the full text. Only one turn streams at a time, so a
     * single reusable service instance is enough.
     */
    _agentText(text, thinkMs, done) {
        const typingId = this._push({ kind: 'typing' });
        this._after(thinkMs ?? TIMING.REVEAL_STAGGER_MS, () => {
            this._remove(typingId);
            const msgId = this._push({ kind: 'msg', role: 'agent', text: '' });
            this._streamInto(msgId, text || '', done);
        });
    }

    /**
     * Drive a TypewriterService that writes `full` into the given message record
     * frame-by-frame, then calls `done`. Reduced-motion → land the text at once.
     */
    _streamInto(msgId, full, done) {
        // Retire any prior stream (turns are sequential, but be defensive).
        if (this._typewriter) {
            this._typewriter.destroy();
            this._typewriter = null;
        }

        if (this._prefersReducedMotion || !full) {
            this._replace(msgId, { text: full });
            this._scrollSoon();
            if (done) done();
            return;
        }

        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            if (done) done();
        };

        const tw = new TypewriterService((shown) => {
            this._replace(msgId, { text: shown });
            this._scrollSoon();
            // When the animation lands the last character, chain the next beat.
            // (onUpdate delivers the cursor-stripped final text once idle.)
            if (shown === full) finish();
        });
        this._typewriter = tw;
        tw.addChunk(full);
    }

    // -- intake (beat 1: auto-fired greeting + 3 goal cards) ---------------
    /**
     * Present the onboarding intake on session boot. Grounded in the Agent Script
     * `system.messages.welcome` + `start_agent` pattern (vault 13): the agent
     * greets unsolicited, then offers the 3 goal cards (⚡ Nested card idiom,
     * vault 12). Selecting a goal (or free-typing) starts the diagnostic.
     */
    _presentIntake() {
        if (this._started) return;
        this._started = true;
        this._intake = getIntake(this.userFirstName);

        // Greeting streams as an agent turn, then the goal cards appear.
        this._agentText(this._intake.greetingBody, TIMING.THINKING_MS, () => {
            this._agentText(this._intake.greetingPrompt, TIMING.REVEAL_STAGGER_MS, () => {
                this._push({ kind: 'intake', goals: this._intake.goals });
            });
        });
    }

    /** A goal card was selected → echo it as a user turn, drop the intake cards,
     *  and proceed into the flow with that goal as the opening intent. */
    handleGoalSelect(event) {
        const goalId = event?.detail?.goalId;
        const goal = (this._intake?.goals || []).find((g) => g.goalId === goalId);
        // Collapse the intake card (goal chosen) and echo the human label.
        this._records = this._records.filter((m) => m.kind !== 'intake');
        this._push({ kind: 'msg', role: 'user', text: goal ? goal.title : 'Help me get started' });
        // Reset the started-guard so _startConversation runs the flow body.
        this._started = false;
        this._startConversation(goal ? goal.title : undefined, goalId);
    }

    // -- conversation flow -------------------------------------------------
    _startConversation(openingText, goalId) {
        if (this._started) return;
        this._started = true;
        this._goalId = goalId || this._goalId;
        void openingText; // opening user turn already echoed by the caller

        // "Not sure" leads with a lighter framing; the others acknowledge intent.
        const lead = this._goalId === 'unsure'
            ? "No problem — let's figure it out together. A few quick questions and I'll tailor your setup."
            : "Great — a few quick questions and I'll tailor your Salesforce setup to you.";
        this._agentText(lead, TIMING.THINKING_MS, () => this._beginDiagnostic());
    }

    // -- beat 2: structured branching diagnostic ---------------------------
    /** Kick off the 5-question diagnostic at step 0. Answers accumulate in
     *  this._userContext (the reusable user-context bag — beat 3 persists it). */
    _beginDiagnostic() {
        this._userContext = this._userContext || {};
        this._diagStep = 0;
        this._presentDiagnosticQuestion();
    }

    /** Present the question for the current step, branched on prior answers. */
    _presentDiagnosticQuestion() {
        const q = getDiagnosticQuestion(this._diagStep, this._userContext);
        if (!q) {
            this._finishDiagnostic();
            return;
        }
        // The question renders as its own card after a brief typing beat.
        const typingId = this._push({ kind: 'typing' });
        this._after(TIMING.REVEAL_STAGGER_MS, () => {
            this._remove(typingId);
            this._diagMsgId = this._push({ kind: 'diagnostic', question: q });
        });
    }

    /** An answer was selected: capture it, echo the human label, advance. */
    handleDiagnosticAnswer(event) {
        const { key, value, label } = event.detail || {};
        if (!key) return;
        this._userContext = { ...(this._userContext || {}), [key]: value };
        // Collapse the answered question card and echo the choice as a user turn.
        if (this._diagMsgId) {
            this._remove(this._diagMsgId);
            this._diagMsgId = null;
        }
        this._push({ kind: 'msg', role: 'user', text: label || value });
        this._diagStep += 1;
        this._presentDiagnosticQuestion();
    }

    /** All questions answered → acknowledge, persist the user context (beat 3),
     *  then reason/plan over the answers. (Beat 4 makes planning consume
     *  this._userContext.) */
    _finishDiagnostic() {
        // Beat 3: persist the captured answers to the reusable user-context store
        // (stubbed-but-backed — names Data Cloud KG + AIP-321 MCP; vault 13).
        persistUserContext(this._userContext || {});
        this._agentText(
            "Thanks — that gives me a clear picture. Let me put together a plan tailored to you.",
            TIMING.THINKING_MS,
            () => {
                // The single badged beat-3 pixel: a "saved to your user context"
                // Callout. No graph UI (headless MCP = no render surface).
                this._push({ kind: 'contextcallout', callout: getUserContextCallout() });
                // Downstream beat 1: the recommendation card — "here's the plan
                // I'd propose" (derived from the captured answers), with accept /
                // adjust CTAs. The plan composes only after the user accepts
                // (handleRecommendationAccept), so the proposal reads as a real
                // decision point, not an auto-advance.
                this._after(TIMING.REVEAL_STAGGER_MS, () => {
                    this._recMsgId = this._push({
                        kind: 'recommendation',
                        recommendation: getRecommendation(this._userContext || {}),
                    });
                });
            },
        );
    }

    /** Recommendation accepted → drop the card, compose + present the plan. */
    handleRecommendationAccept() {
        if (this._recMsgId) {
            this._remove(this._recMsgId);
            this._recMsgId = null;
        }
        this._agentText(COPY.planComposed, TIMING.REVEAL_STAGGER_MS, () => {
            this._runPlanningBeat();
        });
    }

    /** "Adjust" → a light acknowledgement, then proceed with the plan anyway
     *  (in this prototype "adjust" is conversational, not a re-interview). */
    handleRecommendationAdjust() {
        if (this._recMsgId) {
            this._remove(this._recMsgId);
            this._recMsgId = null;
        }
        this._push({ kind: 'msg', role: 'user', text: 'I want to adjust this plan' });
        this._agentText(
            "Sure — here's the plan to start with. You can tweak any step, skip what you don't need, or ask me to change the approach as we go.",
            TIMING.THINKING_MS,
            () => this._runPlanningBeat(),
        );
    }

    /**
     * Resolve the intake goal to the play id to compose. The reference adoption
     * arc is the approved spine for every intake goal (setup / scale / unsure);
     * EAC/ECI are conditional nodes inside it. Isolated here so the goal→play
     * mapping lives in one place (and a future goal could branch to another play).
     */
    _planId() {
        // All current intake goals lead to the adoption arc.
        return 'cold-start-adoption';
    }

    /** Planning beat: probabilistic LLM idiom (Predictable Execution Boundary). */
    _runPlanningBeat() {
        const steps = [
            { label: 'Reading your org context', active: true, done: false },
            { label: 'Matching to the best cold-start play', active: false, done: false },
            { label: 'Composing your steps', active: false, done: false },
        ];
        const thinkId = this._push({
            kind: 'thinking',
            variant: 'planning',
            label: COPY.planningThinking,
            expanded: true,
            steps,
        });
        // Tick the planning steps, then compose the play + post the plan card.
        // Beat 5: compose CONDITIONALLY against the captured diagnostic answers —
        // EAC/ECI nodes are included only when the user's answers make them
        // valuable (see the play steps' includeWhen predicates).
        this._tickThinking(thinkId, steps, () => {
            // Beat 5: compose CONDITIONALLY against the captured diagnostic answers.
            // The intake goal selects the play: the reference "Getting Started"
            // adoption arc (cold-start-adoption) is the approved spine for all
            // three intake goals; EAC/ECI ride inside it as conditional nodes
            // (their includeWhen). cold-start-eac-eci is kept as a fallback.
            this.engine.composePlay(this._planId(), this._userContext || {});
            this._planMsgId = this._push({ kind: 'plan', plan: this.engine.getPlanModel(), collapsed: false });
            this._beginStep();
        });
    }

    /** Advance a thinking-step list one tick at a time, then call done(). */
    _tickThinking(thinkId, steps, done, i = 0) {
        if (i >= steps.length) {
            if (done) done();
            return;
        }
        const next = steps.map((s, idx) => ({
            ...s,
            active: idx === i,
            done: idx < i,
        }));
        this._replace(thinkId, { steps: next });
        this._after(TIMING.SKILL_TIER_MS, () => {
            // mark current done on the last tick
            if (i === steps.length - 1) {
                const all = steps.map((s) => ({ ...s, active: false, done: true }));
                this._replace(thinkId, { steps: all });
            }
            this._tickThinking(thinkId, steps, done, i + 1);
        });
    }

    /** Present the active step card + intro copy. */
    _beginStep() {
        const step = this.engine.getActiveStep();
        if (!step) {
            this._wrapUp();
            return;
        }
        this.engine.beginStep(step.id);
        const intro = step.id === 'step-eac' ? COPY.eacIntro
            : step.id === 'step-eci' ? COPY.eciIntro
            : step.description;
        // The user is proceeding with the next step → withdraw the momentary
        // "Change the plan" affordance on the (now scrolled-up) plan card.
        if (this._planMsgId) this._replace(this._planMsgId, { editable: false });
        this._refreshPlan();
        this._agentText(intro, TIMING.REVEAL_STAGGER_MS, () => {
            this._push({ kind: 'step', step, state: 'in_progress', busy: false });
        });
    }

    _refreshPlan() {
        if (this._planMsgId) {
            this._replace(this._planMsgId, { plan: this.engine.getPlanModel() });
        }
    }

    /**
     * Re-stream the plan card to the conversation after a step completes, so the
     * updated plan comes back into view (in a scrolling chat the original plan
     * has scrolled far up). Streamed BEFORE the payoff — the plan is the
     * RECONSIDER point ("Change the plan"); the payoff below carries the CONTINUE
     * action. The prior plan record is removed so only one plan card lives in the
     * transcript. Grounded in the CAP re-emit model (a stateful display re-emitted
     * as the agent's turn). When the next step begins, _beginStep withdraws the
     * editable affordance.
     */
    _reStreamPlan() {
        if (this._planMsgId) this._remove(this._planMsgId);
        this._planMsgId = this._push({
            kind: 'plan',
            plan: this.engine.getPlanModel(),
            collapsed: false,
            editable: true,
        });
    }

    /**
     * "Change the plan" tapped on the re-streamed plan card. In this prototype
     * it's a conversational affordance: acknowledge and invite the change (a real
     * build would re-open planning against the user context). Withdraw the
     * editable affordance so it doesn't linger.
     */
    handleChangePlan() {
        if (this._planMsgId) this._replace(this._planMsgId, { editable: false });
        this.composerDisabled = false;
        this._push({ kind: 'msg', role: 'user', text: 'I want to change the plan' });
        this._agentText(
            "Sure — tell me what you'd like to adjust: add or drop a step, reorder them, or change the focus. I'll re-plan around it.",
            TIMING.THINKING_MS,
        );
    }

    /**
     * Guided-tour step (bearings / demo / first-lead): launch → self-report done
     * → payoff → advance. The reference launches an Arcade tour / coach-mark
     * walkthrough on a left canvas; in the single well we post the step's
     * launchNote as an agent turn, mark the step complete, then reveal the payoff
     * card. The payoff card carries its own "On to Step N" advance button
     * (payoffadvance), so the user drives the pace — matching the reference's
     * per-step return-to-conversation loop. No tool calls, no skill execution.
     */
    _runGuidedTourStep(stepId, stepMsg) {
        const step = stepMsg.step;
        this._replace(stepMsg.id, { busy: true });
        this.composerDisabled = true;

        // The launch beat: the agent's "here's your walkthrough" turn (non-media
        // guided-tour steps, e.g. the coach-mark first-lead step).
        const launch = step.launchNote || step.description || '';
        this._agentText(launch, TIMING.REVEAL_STAGGER_MS, () => {
            this._finishGuidedTourStep(stepId, stepMsg.id, step);
        });
    }

    /**
     * Media Learn beats (bearings/demo) render the poster + "Watch" link INSIDE
     * the step card (the sanctioned HXL AC-media degradation — vault 18). The link
     * both opens the Arcade in a new tab AND completes the step, so there's a
     * single card and a single click (no separate media card, no "launch → Done"
     * round-trip). The step card fires `watch` on that click.
     */
    handleStepWatch(event) {
        const stepId = event.detail?.stepId;
        const stepMsg = this._records.find((m) => m.kind === 'step' && m.step?.id === stepId);
        if (!stepMsg || stepMsg.busy || stepMsg.state === 'complete') return;
        this._replace(stepMsg.id, { busy: true });
        this.composerDisabled = true;
        // The window.open already happened in the step card; go straight to
        // completion + payoff (same sequence as a guided-tour step, no launch line).
        this._finishGuidedTourStep(stepId, stepMsg.id, stepMsg.step);
    }

    /**
     * Shared completion for guided-tour + media Learn beats: mark complete, advance
     * the rail, re-stream the plan (reconsider point — "Change the plan"), then the
     * payoff (which carries the CONTINUE / "On to Step N" action).
     */
    _finishGuidedTourStep(stepId, stepMsgId, step) {
        this.engine.advance(stepId);
        this._replace(stepMsgId, { busy: false, state: 'complete' });
        this._refreshPlan();
        this._after(TIMING.PAYOFF_REVEAL_MS, () => {
            this._reStreamPlan();
            if (step.payoff) this._push({ kind: 'payoff', payoff: step.payoff });
            this.composerDisabled = false;
        });
    }

    /**
     * A payoff card's "On to Step N" advance button fired (payoffadvance). Move
     * to the next step (or wrap up). Guarded so a second click is a no-op once
     * we've moved on.
     */
    handlePayoffAdvance() {
        if (this._advancing) return;
        this._advancing = true;
        // Clear the guard on the next tick so the following step's payoff can
        // advance in turn.
        this._after(TIMING.REVEAL_STAGGER_MS, () => { this._advancing = false; });
        this._nextStepOrWrap();
    }

    // -- step CTA → kind-aware execution -----------------------------------
    // Two interaction models share one step card (vault 15 re-crawl):
    //  - guided-tour (bearings/demo/first-lead): launch → self-report Done →
    //    payoff → advance. No headless skill, no tool calls.
    //  - skill-directive (EAC/ECI/team): the SentOS toolBatch → execution
    //    thinking-steps → payoff → advance path.
    handleStepCta(event) {
        const stepId = event.detail?.stepId;
        const stepMsg = this._records.find((m) => m.kind === 'step' && m.step?.id === stepId);
        // Guard against double-fire (double-click / keyboard+click): ignore if
        // this step is already executing or done.
        if (!stepMsg || stepMsg.busy || stepMsg.state === 'complete') return;

        // Guided-tour steps don't execute a skill — they launch a surface, the
        // user self-reports done, then the payoff posts. Route them separately.
        // Media Learn beats (bearings/demo) have NO CTA button — they complete via
        // the in-card "Watch" link (handleStepWatch) — so only non-media
        // guided-tour steps (the coach-mark first-lead) reach here.
        const step = stepMsg.step;
        if (step && step.kind === 'guided-tour' && !step.media) {
            this._runGuidedTourStep(stepId, stepMsg);
            return;
        }

        // The EAC step re-sequences into: external Google OAuth hop → agent
        // "connected" → sync-settings card → Save → skill execution → agenda
        // (vault 17 Q5). The CTA "Connect Google Workspace" starts the external
        // hop; the sync card's Save (handleSyncSave) runs the actual execution.
        if (step && step.id === 'step-eac' && step.connect) {
            this._replace(stepMsg.id, { busy: true });
            this.composerDisabled = true;
            this._eacStepId = stepId;
            const c = step.connect;
            // Post the external-hop beat (pending), then resolve it to connected.
            const hopId = this._push({
                kind: 'externalhop',
                provider: c.provider,
                account: c.account,
                iconUrl: assetUrl(c.iconUrl), // BASE_URL-resolved (dev "/" + gh-pages "./")
                connected: false,
            });
            this._after(TIMING.SKILL_TIER_MS * 2, () => {
                this._replace(hopId, { connected: true });
                // Agent confirms the connection, then posts the native sync card.
                this._agentText(
                    `Connected — ${c.provider} is linked. Now review your company sync settings; I'll apply them when you save.`,
                    TIMING.REVEAL_STAGGER_MS,
                    () => {
                        this._push({
                            kind: 'syncsettings',
                            heading: c.syncHeading,
                            provider: c.provider,
                            settings: c.toggles,
                            saveLabel: c.saveLabel,
                        });
                        this.composerDisabled = false;
                    },
                );
            });
            return;
        }

        // The "Add your team" step has an interactive surface BEFORE execution:
        // the editable Slack role table. Its CTA posts that card; the actual
        // provisioning runs only when the user hits "Sync Selected" (handleTeamSync).
        if (step && step.id === 'step-add-team' && step.teamRoster) {
            this._replace(stepMsg.id, { busy: true });
            this.composerDisabled = true;
            this._agentText(
                (step.detectedContext && step.detectedContext.note) || 'Here are your teammates from Slack.',
                TIMING.REVEAL_STAGGER_MS,
                () => {
                    this._teamStepId = stepId;
                    this._push({
                        kind: 'teamcard',
                        roster: step.teamRoster,
                        roleOptions: step.roleOptions,
                        access: step.teamAccess,
                        // Let the team card use its own "Sync Selected" default —
                        // the step's "Add from Slack" is the CTA that OPENED the
                        // roster; the in-table confirm button is "Sync Selected".
                    });
                    this.composerDisabled = false;
                },
            );
            return;
        }

        this._replace(stepMsg.id, { busy: true });
        this.composerDisabled = true;
        this._executeSkillStep(stepId, stepMsg);
    }

    /**
     * The headless skill-execution sequence (skill-directive steps): play the
     * SentOS tool-call batch (toolBatch/toolMessage idiom — rows tick running →
     * complete), then the bounded execution thinking-steps, then the payoff +
     * advance (via _tickExecution). Extracted so both a direct step CTA and the
     * team-sync confirmation can drive it. Assumes the step card is already busy.
     */
    _executeSkillStep(stepId, stepMsg) {
        const run = this.engine.simulateSkillExecution(stepId);
        if (!run.ok) return;
        this._playToolBatch(stepId, () => {
            const phases = run.phases.map((p, idx) => ({
                label: p.label,
                active: idx === 0,
                done: false,
            }));
            const toolId = this._push({
                kind: 'thinking',
                variant: 'execution',
                skillName: run.skillName,
                label: 'Starting…',
                expanded: true,
                steps: phases,
            });
            this._tickExecution(toolId, phases, run, stepId, stepMsg);
        });
    }

    /**
     * The sync-settings card's Save fired (syncsave). Drop the sync card, echo
     * the save, then run the EAC skill execution — which posts the agenda payoff
     * and (via its advanceLabel) click-gates to the next step.
     */
    handleSyncSave(event) {
        const settings = (event.detail && event.detail.settings) || [];
        const onCount = settings.filter((s) => s.on).length;
        this._records = this._records.filter((m) => m.kind !== 'syncsettings');
        this._push({ kind: 'msg', role: 'user', text: `Save sync settings (${onCount} on)` });
        const stepId = this._eacStepId;
        const stepMsg = this._records.find((m) => m.kind === 'step' && m.step?.id === stepId);
        if (!stepMsg) return;
        this.composerDisabled = true;
        this._executeSkillStep(stepId, stepMsg);
    }

    /**
     * The team role-table's "Sync Selected" fired (teamsync). Drop the team
     * card, echo the confirmation, then run the provisioning skill execution —
     * which posts the "Boom 💥 invites sent" team payoff and advances the plan.
     */
    handleTeamSync(event) {
        const members = (event.detail && event.detail.members) || [];
        // Collapse the interactive team card.
        this._records = this._records.filter((m) => m.kind !== 'teamcard');
        const count = members.length;
        this._push({ kind: 'msg', role: 'user', text: `Sync ${count} ${count === 1 ? 'teammate' : 'teammates'}` });
        const stepId = this._teamStepId;
        const stepMsg = this._records.find((m) => m.kind === 'step' && m.step?.id === stepId);
        if (!stepMsg) return;
        this.composerDisabled = true;
        this._executeSkillStep(stepId, stepMsg);
    }

    /**
     * Play a tool-call batch for a step: push a 'toolbatch' record whose rows
     * start 'running', then flip each to 'complete' one tier at a time, then
     * call `done`. Mirrors SentOS toolBatch, where a row updates in place as its
     * status streams. If the step has no tool fixtures, calls done immediately.
     */
    _playToolBatch(stepId, done) {
        const tools = getToolCallsForStep(stepId);
        if (!tools.length) {
            if (done) done();
            return;
        }
        // Initial render: all rows running, showing the in-flight description.
        const rows = tools.map((t) => ({
            id: t.id,
            category: t.category,
            description: t.runningDescription,
            count: null,
            status: 'running',
        }));
        const batchId = this._push({ kind: 'toolbatch', tools: rows });

        const completeOne = (i) => {
            if (i >= tools.length) {
                if (done) done();
                return;
            }
            this._after(TIMING.SKILL_TIER_MS, () => {
                // Flip row i to complete: final description + result count.
                const next = rows.map((r, idx) => idx === i
                    ? { ...r, status: 'complete', description: tools[i].description, count: tools[i].count }
                    : r);
                // Persist the mutation for subsequent ticks.
                rows.splice(0, rows.length, ...next);
                this._replace(batchId, { tools: next });
                completeOne(i + 1);
            });
        };
        completeOne(0);
    }

    _tickExecution(toolId, phases, run, stepId, stepMsg, i = 0) {
        if (i >= phases.length) {
            // Execution complete: mark step done, post payoff, advance plan.
            this._replace(toolId, { label: 'Done', steps: phases.map((s) => ({ ...s, active: false, done: true })) });
            if (stepMsg) this._replace(stepMsg.id, { busy: false, state: 'complete' });

            const adv = this.engine.advance(stepId);
            this._refreshPlan();

            const payoff = run.result?.payoff;
            this._after(TIMING.PAYOFF_REVEAL_MS, () => {
                // Success copy + edge-unlock note (§8.3 visible edges).
                const successCopy = stepId === 'step-eac' ? COPY.eacSuccess
                    : stepId === 'step-eci' ? COPY.eciSuccess : null;
                const unlockNote = this._unlockNote(adv.unlocked);

                // Stream the plan FIRST (reconsider point — "Change the plan"),
                // THEN the success copy + payoff (which carries the CONTINUE /
                // "On to Step N" action via payoffadvance → handlePayoffAdvance).
                // Advancement is USER-DRIVEN (every step requires the click),
                // matching the reference + the widget-initiated-follow-up-turn
                // model (vault 17 Q4). Only payoffs without an advanceLabel
                // auto-continue.
                const waitForClick = !!(payoff && payoff.advanceLabel);
                this._reStreamPlan();

                this._agentText(successCopy, TIMING.REVEAL_STAGGER_MS, () => {
                    const revealPayoff = () => {
                        if (payoff) this._push({ kind: 'payoff', payoff });
                        if (waitForClick) {
                            this.composerDisabled = false;
                        } else {
                            this._nextStepOrWrap();
                        }
                    };
                    if (unlockNote) {
                        this._agentText(unlockNote, TIMING.REVEAL_STAGGER_MS, revealPayoff);
                    } else {
                        revealPayoff();
                    }
                });
            });
            return;
        }
        const label = phases[i].label;
        this._replace(toolId, {
            label,
            steps: phases.map((s, idx) => ({ ...s, active: idx === i, done: idx < i })),
        });
        this._after(TIMING.SKILL_TIER_MS, () => this._tickExecution(toolId, phases, run, stepId, stepMsg, i + 1));
    }

    /** Build the "EAC unlocked ECI" note from resolveEdges output (§8.3). */
    _unlockNote(unlocked) {
        if (!unlocked || !unlocked.unlocks || !unlocked.unlocks.length) return null;
        const names = unlocked.unlocks.map((n) => n.title).join(', ');
        return `That just unlocked ${names} — it builds right on top.`;
    }

    _nextStepOrWrap() {
        this.composerDisabled = false;
        if (this.engine.isComplete()) {
            this._wrapUp();
        } else {
            this._beginStep();
        }
    }

    // -- skip (off-script contract §8.5) -----------------------------------
    handleStepSkip(event) {
        const stepId = event.detail?.stepId;
        const stepMsg = this._records.find((m) => m.kind === 'step' && m.step?.id === stepId);
        this.engine.skip(stepId);
        if (stepMsg) this._replace(stepMsg.id, { state: 'skipped' });
        this._refreshPlan();
        this._agentText('No problem — we can come back to that anytime.', TIMING.REVEAL_STAGGER_MS, () => {
            this._nextStepOrWrap();
        });
    }

    // -- wrap-up: completion recap + what-next re-entry loop ---------------
    _wrapUp() {
        this.engine.writeBackGossip();
        this.engine.enqueueScript('build-sales-pipeline');
        // Downstream beat 7: the "You've done it all" recap + 4 what-next cards
        // (derived from the ACTUAL composed plan so a 4- or 6-step plan recaps the
        // right steps). Replaces the old single next-best-action chip.
        this._agentText(COPY.completion, TIMING.REVEAL_STAGGER_MS, () => {
            this._push({ kind: 'wrap', ...getWrapUp(this.engine.getPlanModel()) });
        });
    }

    /**
     * A what-next card fired (wrapselect). Route the re-entry: "all set" closes
     * out; the others acknowledge and (for another goal) surface the queued
     * follow-on play through the composer's recommendations primitive.
     */
    handleWrapSelect(event) {
        const id = event.detail && event.detail.id;
        // Collapse the wrap card and echo the choice.
        const chosen = { 'another-goal': 'Set up another goal', 'another-walkthrough': 'Try another walkthrough', 'keep-learning': 'Keep learning', 'all-set': "I'm all set for now" }[id] || 'Continue';
        this._records = this._records.filter((m) => m.kind !== 'wrap');
        this._push({ kind: 'msg', role: 'user', text: chosen });
        if (id === 'all-set') {
            this._agentText("Perfect — you're all set. I've saved your progress; just ask me anything whenever you need a hand. 👋", TIMING.THINKING_MS);
            return;
        }
        if (id === 'another-goal') {
            this._agentText(
                'Love it — what would you like to set up next? I can help with your pipeline, your team, or another cloud.',
                TIMING.THINKING_MS,
                () => {
                    this.recommendations = [
                        { id: 'nba-pipeline', label: 'Set up my pipeline next', value: 'build my sales pipeline', iconName: 'utility:opportunity' },
                    ];
                },
            );
            return;
        }
        // walkthrough / keep-learning → a light acknowledgement.
        this._agentText(
            "Great choice — I'll line that up for you. (This is where that flow would continue.)",
            TIMING.THINKING_MS,
        );
    }

    // -- Manage Connections modal (opened from the composer sources cluster) --
    handleManageConnections() {
        // 'medium' so the 3-across connector grid fits without clipping the
        // third column (real 264 uses 'small', but its tiles are narrower).
        ManageConnectionsModal.open({
            size: 'medium',
            sources: getMockSources(),
        });
    }

    // -- Share Feedback modal (opened from the composer footer link) --------
    async handleFeedback() {
        const result = await FeedbackModal.open({ size: 'small', label: 'Share feedback' });
        // result is null on Cancel/X; an object on Submit. Real 264 posts it;
        // the prototype acknowledges with the real success toast.
        if (result) {
            Toast.show({
                label: 'Feedback Received',
                message: 'We appreciate your feedback.',
                variant: 'success',
            }, this);
        }
    }

    // -- composer + off-script catch ---------------------------------------
    handleComposerSend(event) {
        const { value, isRecommendation } = event.detail;
        this._push({ kind: 'msg', role: 'user', text: value });

        // A selected recommendation (next-best-action) clears the rec row and
        // routes to its follow-on play.
        if (isRecommendation || value === 'build my sales pipeline') {
            this.recommendations = [];
            this._agentText(
                'Love it — that’s queued up as your next play. (This is where the pipeline play would begin.)',
                TIMING.THINKING_MS,
            );
            return;
        }

        // Preview-node intents: a chart/analytics response or a proposed-record
        // draft. Both reproduce core surfaces that are GATED OFF in production,
        // so each renders behind a Preview badge (see the template branches).
        const t = (value || '').toLowerCase();
        if ((t.includes('chart') || t.includes('pipeline') || t.includes('analytic')) && !t.includes('build')) {
            this._agentText(
                'Here’s your pipeline by stage.',
                TIMING.THINKING_MS,
                () => this._push({ kind: 'chart', chart: getChartFixture() }),
            );
            return;
        }
        if ((t.includes('create') || t.includes('new') || t.includes('add')) && t.includes('opportunit')) {
            this._agentText(
                'Here’s the opportunity I’d create — review it before I go ahead.',
                TIMING.THINKING_MS,
                () => this._push({ kind: 'recorddraft', record: getRecordDraftFixture() }),
            );
            return;
        }

        // Off-script graceful catch (§8.5): answer a few anticipated questions.
        const answer = this._scriptedAnswer(value);
        this._agentText(answer, TIMING.THINKING_MS);
    }

    _scriptedAnswer(text) {
        const t = (text || '').toLowerCase();
        if (t.includes('what') && (t.includes('eac') || t.includes('activity capture'))) {
            return 'Einstein Activity Capture automatically syncs your emails and calendar events to the right Salesforce records — so you never log activity by hand.';
        }
        if (t.includes('what') && (t.includes('eci') || t.includes('conversation insights'))) {
            return 'Einstein Conversation Insights transcribes and analyzes your sales calls, surfacing next steps, competitor mentions, and key moments automatically.';
        }
        if (t.includes('why') && t.includes('email')) {
            return 'I only need email & calendar access so Activity Capture can sync your messages and meetings — it stays in your control and you can disable it anytime in Setup.';
        }
        if (t.includes('skip') || t.includes('later')) {
            return 'Of course — you can skip any step with “Skip for now,” and I’ll keep it on your plan for whenever you’re ready.';
        }
        return "Good question. For this guided setup I’m focused on getting your sales activity flowing — let’s pick up the current step, and you can ask me anything along the way.";
    }

}
