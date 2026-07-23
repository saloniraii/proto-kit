import { LightningElement } from 'lwc';

/**
 * Route-level shell for the /agent-config tab. The heavy lifting (stepper,
 * per-step forms, URL param handling) lives in the reusable
 * ui-gc-agent-config composite; this page just gives it a route and a
 * consistent page header.
 */
export default class AgentConfig extends LightningElement {}
