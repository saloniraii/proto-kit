/**
 * Onboarding Engine — the cold-start state machine. Pure functions + a factory,
 * UI-agnostic (returns data, never touches the DOM). This is the deterministic
 * core inside the Predictable Execution Boundary: the LLM "plans" (scripted
 * thinking beats), this engine executes/records state deterministically
 * (01-scope-canvas §6; 03-design-and-build-spec §2.3 data/onboardingEngine row).
 *
 * Responsibilities (03 §2.3):
 *  - createEngine(persona) → an engine instance holding mutable state.
 *  - selectIntent(goal) → resolve a goal to a play (via data/plays).
 *  - composePlay(play) → ordered, lifecycle-tagged step instances.
 *  - getPlanModel() → derived pinned-plan-card model (single source of truth).
 *  - advance(stepId) / skip(stepId) → lifecycle transitions.
 *  - simulateSkillExecution(step) → async-ish tiered skill loop
 *    (listAiAgentSkills → loadAiAgentSkill → executeAiAgentSkillTool) emitting
 *    thinking-step phases then the payoff result (gdocs-B-patterns.md tiers).
 *  - resolveEdges(nodeId) → experience-graph relationships (EAC unlocks ECI).
 *  - stepToUem(step) → the UEM-shaped descriptor (03 §2.4 mosaicsLinker nod).
 *
 * Lifecycle: stepStates{ id → 'not_started' | 'in_progress' | 'complete' |
 * 'skipped' } (03 §2.3; prior-prototype §4.4/§11 — proto's completedSteps +
 * activeStep + stepPhase map exactly onto this enum).
 *
 * Determinism: no Math.random, no Date.now in transitions (only an injectable
 * `now()` for the gossip timestamp). Same inputs → same outputs.
 *
 * Imports sibling data modules by the `data/<name>` path idiom (same as how
 * components import `data/contacts`). No LWC, no DOM, no external deps.
 */

import { findPlayByGoal, getPlayById, SKILL_TIERS } from 'data/plays';
import { getRelatedNodes, getNodeById } from 'data/experienceGraph';

// Lifecycle enum (single source of truth for the four states).
const STEP_STATE = Object.freeze({
    NOT_STARTED: 'not_started',
    IN_PROGRESS: 'in_progress',
    COMPLETE: 'complete',
    SKIPPED: 'skipped',
});

// UEM response-type vocabulary (03 §2.4). Mirrors the HXL/ACC contract where
// the agent emits typed data resolved to inline LWCs. We map step.kind → the
// component the mosaicsLinker-style map would resolve.
const UEM_RESPONSE_TYPE = 'salesforce/uiMetadata';

// mosaicsLinker-style map: { cardName → ui-* component } (03 §2.4). The step
// kind selects which onboarding card renders the descriptor.
const COMPONENT_OVERRIDES = Object.freeze({
    'traversal': 'ui-onboarding-step-card',
    'skill-directive': 'ui-onboarding-step-card',
    'go-config': 'ui-onboarding-step-card',
    // Guided adoption steps (tour/demo/walkthrough — vault 15) render through the
    // same step card; their payoffs vary (glossary/demo-recap/coachmark).
    'guided-tour': 'ui-onboarding-step-card',
    'plan': 'ui-onboarding-plan-card',
    'payoff': 'ui-onboarding-payoff-card',
});

// Lightning-type FQN per step kind — the typed payload an ACC renderer would
// resolve. Illustrative FQNs (the prototype mocks the metaUi early-return path;
// no LDS round-trip — 03 §2.4).
const LIGHTNING_TYPE_FQN = Object.freeze({
    'traversal': 'lightning__onboardingTraversalStep',
    'skill-directive': 'lightning__onboardingSkillStep',
    'go-config': 'lightning__onboardingConfigStep',
    'guided-tour': 'lightning__onboardingGuidedTourStep',
});

// ---------------------------------------------------------------------------
// Pure helpers (exported for reuse + testability).
// ---------------------------------------------------------------------------

/**
 * Resolve a goal string to a play. Thin wrapper over data/plays.findPlayByGoal
 * so callers depend only on the engine. Returns a play object or null.
 */
export function selectIntent(goal) {
    return findPlayByGoal(goal);
}

/**
 * Compose a play into ordered step instances tagged with initial lifecycle.
 * Returns a NEW array of step instances ({ ...step, status }). Does not mutate
 * the play. First step is left 'not_started' — the engine starts it on demand.
 */
/**
 * Evaluate a serializable `includeWhen` rule against the captured diagnostic
 * answers (beat 5 conditional plan composition). Rules are declarative DATA (not
 * JS closures — closures don't survive the play fixtures' JSON deep-clone) that
 * model Agent Script `if @variables.X == …` branching:
 *   - clause: { field: [allowedValues] }  → ctx[field] is one of allowedValues
 *   - clause: { field: { not: [values] } } → ctx[field] is set and NOT one of values
 *   - rule: { anyOf: [clause,…] }  → include if ANY clause matches
 *   - rule: { allOf: [clause,…] }  → include only if EVERY clause matches
 * No rule → always include.
 */
function matchesClause(clause, ctx) {
    return Object.entries(clause).every(([field, spec]) => {
        const v = ctx[field];
        if (spec && typeof spec === 'object' && Array.isArray(spec.not)) {
            return v != null && v !== '' && !spec.not.includes(v);
        }
        return Array.isArray(spec) && spec.includes(v);
    });
}

function includeStep(rule, ctx) {
    if (!rule || typeof rule !== 'object') return true;
    if (Array.isArray(rule.anyOf)) return rule.anyOf.some((c) => matchesClause(c, ctx));
    if (Array.isArray(rule.allOf)) return rule.allOf.every((c) => matchesClause(c, ctx));
    // A bare clause object.
    return matchesClause(rule, ctx);
}

export function composePlay(play, userContext) {
    if (!play || !Array.isArray(play.steps)) return [];
    // A step with an `includeWhen` rule is included only when the rule matches
    // the captured answers. With no context (or no rule) every step is kept —
    // preserving the original demo behavior. `includeWhen` is stripped from the
    // emitted instance (authoring metadata, not render state).
    const ctx = userContext || {};
    return play.steps
        .filter((step) => includeStep(step.includeWhen, ctx))
        .map((step) => {
            const { includeWhen, ...rest } = step;
            return { ...rest, status: STEP_STATE.NOT_STARTED };
        });
}

/**
 * Build the UEM-shaped descriptor for a step (03 §2.4). This is the
 * architecture-honesty nod: the same descriptor shape onboarding cards would
 * actually render through in Coworker via ACC.
 *
 *   { responseType, lightningTypeFqn, renderer:{ componentOverrides }, data }
 */
export function stepToUem(step) {
    if (!step) return null;
    const kind = step.kind || 'traversal';
    return {
        responseType: UEM_RESPONSE_TYPE,
        lightningTypeFqn: LIGHTNING_TYPE_FQN[kind] || LIGHTNING_TYPE_FQN.traversal,
        renderer: {
            // Only the override relevant to this kind + its payoff, so a
            // consumer sees the mosaicsLinker mapping it would use.
            componentOverrides: {
                [kind]: COMPONENT_OVERRIDES[kind] || 'ui-onboarding-step-card',
                payoff: COMPONENT_OVERRIDES.payoff,
            },
        },
        // The typed payload the renderer binds to (the step itself, minus the
        // engine-added lifecycle field, which is chrome state not agent data).
        data: stripLifecycle(step),
    };
}

function stripLifecycle(step) {
    const copy = { ...step };
    delete copy.status;
    return copy;
}

/**
 * Resolve the experience-graph neighborhood of a node, for surfacing edges
 * inline ("EAC unlocks ECI"; "Email Auth required for EAC"). Thin wrapper over
 * data/experienceGraph.getRelatedNodes, plus the hydrated node itself.
 */
export function resolveEdges(nodeId) {
    const node = getNodeById(nodeId);
    if (!node) return null;
    return { node, ...getRelatedNodes(nodeId) };
}

// ---------------------------------------------------------------------------
// The engine factory. Holds mutable state; methods are deterministic given the
// same call order. State shape (03 §2.3):
//   { activeScriptId, stepStates:{id→state}, scriptQueue[], personaContext }
// plus `steps[]` (the composed instances) which the plan model is derived from.
// ---------------------------------------------------------------------------

/**
 * Create an engine instance seeded with a persona snapshot.
 * @param {object} persona  the data/persona.getPersona() snapshot.
 * @param {object} [opts]   { now?: () => string } injectable clock for the
 *                          gossip write-back timestamp (determinism).
 */
export function createEngine(persona, opts = {}) {
    // Injectable clock — defaults to ISO now, but tests/replays can pin it.
    const now = typeof opts.now === 'function' ? opts.now : () => new Date().toISOString();

    // --- internal mutable state ------------------------------------------
    const state = {
        activeScriptId: null, // the active play id
        stepStates: {}, // id → STEP_STATE
        scriptQueue: [], // upcoming play ids (next-best-action continuation)
        personaContext: persona || null,
        userContext: {}, // captured diagnostic answers (beat 2) → conditional plan (beat 5)
        steps: [], // composed step instances for the active play
    };

    // --- private helpers --------------------------------------------------
    function findStep(stepId) {
        return state.steps.find((s) => s.id === stepId) || null;
    }

    function setStatus(stepId, status) {
        const step = findStep(stepId);
        if (!step) return false;
        step.status = status;
        state.stepStates[stepId] = status;
        return true;
    }

    // --- public instance API ---------------------------------------------
    return {
        // Expose constants so callers don't reach back into the module.
        STEP_STATE,

        /** Shallow snapshot of engine state (for inspection/serialization). */
        getState() {
            return {
                activeScriptId: state.activeScriptId,
                stepStates: { ...state.stepStates },
                scriptQueue: [...state.scriptQueue],
                personaContext: state.personaContext,
                steps: state.steps.map((s) => ({ ...s })),
            };
        },

        /** The seeded persona (the "start from what we know" context). */
        getPersonaContext() {
            return state.personaContext;
        },

        /**
         * The persona-aware lead recommendation (recommendedNext[0]). Drives the
         * proactive opening chip (03 §3.1).
         */
        getLeadRecommendation() {
            const recs = (state.personaContext && state.personaContext.recommendedNext) || [];
            if (!recs.length) return null;
            return recs.reduce((best, r) => (r.rank < best.rank ? r : best));
        },

        /** selectIntent — resolve a goal to a play (does not activate it). */
        selectIntent(goal) {
            return selectIntent(goal);
        },

        /**
         * Activate a play: compose its steps, reset lifecycle, set active id.
         * Accepts a play object OR a play id. Returns the composed steps.
         */
        composePlay(playOrId, userContext) {
            const play = typeof playOrId === 'string' ? getPlayById(playOrId) : playOrId;
            if (!play) return [];
            state.activeScriptId = play.id;
            // Conditional composition against the captured diagnostic answers
            // (beat 5): EAC/ECI nodes are filtered by their includeWhen predicate.
            const ctx = userContext || state.userContext || {};
            state.steps = composePlay(play, ctx);
            state.stepStates = {};
            for (const step of state.steps) {
                state.stepStates[step.id] = step.status;
            }
            return state.steps.map((s) => ({ ...s }));
        },

        /** Store the captured diagnostic answers so composePlay can filter nodes. */
        setUserContext(userContext) {
            state.userContext = { ...(userContext || {}) };
            return state.userContext;
        },

        /**
         * Enqueue a follow-on play (continuation loop — 03 §3.5). Does not
         * activate it; the viewport calls composePlay() when the user opts in.
         */
        enqueueScript(playId) {
            if (playId && !state.scriptQueue.includes(playId)) {
                state.scriptQueue.push(playId);
            }
            return [...state.scriptQueue];
        },

        /**
         * Derived pinned-plan-card model (single source of truth — 03 §6 "the
         * plan card is derived state"). Returns:
         *   { steps:[{id,label,badge,status}], completeCount, total }
         */
        getPlanModel() {
            const steps = state.steps.map((s) => ({
                id: s.id,
                label: s.label,
                badge: s.badge || null,
                status: s.status,
            }));
            const completeCount = steps.filter(
                (s) => s.status === STEP_STATE.COMPLETE || s.status === STEP_STATE.SKIPPED,
            ).length;
            return { steps, completeCount, total: steps.length };
        },

        /** The active step (first in_progress, else first not_started), or null. */
        getActiveStep() {
            return (
                state.steps.find((s) => s.status === STEP_STATE.IN_PROGRESS) ||
                state.steps.find((s) => s.status === STEP_STATE.NOT_STARTED) ||
                null
            );
        },

        /** Mark a step in_progress (when its card is shown / CTA armed). */
        beginStep(stepId) {
            return setStatus(stepId, STEP_STATE.IN_PROGRESS);
        },

        /**
         * advance — mark a step complete and return the next plan model + the
         * unlocked edges (so the UI can show "EAC unlocked ECI"). Idempotent.
         */
        advance(stepId) {
            setStatus(stepId, STEP_STATE.COMPLETE);
            const step = findStep(stepId);
            const unlocked = step && step.nodeId ? resolveEdges(step.nodeId) : null;
            return { plan: this.getPlanModel(), unlocked, nextStep: this.getActiveStep() };
        },

        /** skip — mark a step skipped (counts toward "done" in the counter). */
        skip(stepId) {
            setStatus(stepId, STEP_STATE.SKIPPED);
            return { plan: this.getPlanModel(), nextStep: this.getActiveStep() };
        },

        /** True when every step is complete or skipped. */
        isComplete() {
            return state.steps.length > 0 && state.steps.every(
                (s) => s.status === STEP_STATE.COMPLETE || s.status === STEP_STATE.SKIPPED,
            );
        },

        /**
         * simulateSkillExecution — the headless A4S passthru, simulated. Mocks
         * the listAiAgentSkills → loadAiAgentSkill → executeAiAgentSkillTool
         * loop (gdocs-B-patterns.md tiers) as a sequence of labeled phases, then
         * resolves the payoff. UI-agnostic: returns a *plan* of phases the
         * viewport plays out (it owns the timers). Promise-like by design — the
         * engine does not own time.
         *
         * Returns:
         *   {
         *     stepId, skillName, skillDirective,
         *     phases: [{ tier, action, label, kind:'thinking' }],
         *     result: { ok:true, payoff, unlocked }
         *   }
         *
         * The viewport renders each phase as a thinking-step (with the matching
         * SKILL_TIER action label) then posts the payoff card and calls
         * advance(stepId).
         */
        simulateSkillExecution(stepOrId) {
            const step = typeof stepOrId === 'string' ? findStep(stepOrId) : stepOrId;
            if (!step) {
                return { ok: false, error: 'unknown-step', phases: [], result: null };
            }
            // Build phases from the step's authored thinkingSteps, tagging each
            // with the canonical SKILL_TIER action (so the UI can label the
            // tool-call tier faithfully).
            const tierAction = (tier) => {
                const t = SKILL_TIERS.find((x) => x.tier === tier);
                return t ? t.action : SKILL_TIERS[SKILL_TIERS.length - 1].action;
            };
            const phases = (step.thinkingSteps || []).map((ts, i) => ({
                index: i,
                tier: ts.tier || 3,
                action: tierAction(ts.tier || 3),
                label: ts.label,
                dependsOn: ts.dependsOn || null,
                kind: 'thinking',
            }));

            // The deterministic result: mark in_progress now (the CTA fired),
            // and prepare the payoff + edge resolution. The viewport calls
            // advance(stepId) after it finishes playing the phases.
            setStatus(step.id, STEP_STATE.IN_PROGRESS);
            const unlocked = step.nodeId ? resolveEdges(step.nodeId) : null;

            return {
                ok: true,
                stepId: step.id,
                skillName: step.skillName || null,
                skillDirective: step.skillDirective || null,
                phases,
                result: {
                    ok: true,
                    payoff: step.payoff ? { ...step.payoff } : null,
                    unlocked,
                },
                // The UEM descriptor for the executing step — architecture nod.
                uem: stepToUem(step),
            };
        },

        /**
         * Write the completed arc back into the persona context (the "gossip"
         * write-back — 01 §3 / 03 §3.5). Mutates personaContext.completedScripts
         * in place and returns the new entry. Uses the injectable clock.
         */
        writeBackGossip() {
            if (!state.personaContext || !state.activeScriptId) return null;
            const completedNodes = state.steps
                .filter((s) => s.status === STEP_STATE.COMPLETE)
                .map((s) => s.nodeId)
                .filter(Boolean);
            const entry = {
                scriptId: state.activeScriptId,
                completedNodes,
                completedAt: now(),
            };
            if (!Array.isArray(state.personaContext.completedScripts)) {
                state.personaContext.completedScripts = [];
            }
            state.personaContext.completedScripts.push(entry);
            return { ...entry, completedNodes: [...completedNodes] };
        },

        /** resolveEdges passthrough (instance convenience). */
        resolveEdges(nodeId) {
            return resolveEdges(nodeId);
        },

        /** stepToUem passthrough (instance convenience). */
        stepToUem(step) {
            return stepToUem(step);
        },
    };
}

export { STEP_STATE, COMPONENT_OVERRIDES, UEM_RESPONSE_TYPE };
