import { LightningElement } from 'lwc';

/**
 * page-coworker — the full-page Agentforce Coworker route (the "conversational
 * OS" main-panel takeover). This is a thin route wrapper; the conversational
 * well + onboarding beat-sequencer live in <ui-coworker-viewport>, so both
 * renderer "looks" (reuse / extend) modify one component, not a page+viewport
 * pair.
 *
 * Grounds: real Coworker (SentOS) is a full-page routed takeover
 * (standard__search page), NOT a docked panel — see vault 04-rev2 spec §0/§1.
 */
export default class Coworker extends LightningElement {}
