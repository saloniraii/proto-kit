/**
 * coworkerUserContext — a STUBBED-BUT-BACKED model of persisting the onboarding
 * interview answers into a reusable, cross-surface user-context store (beat 3).
 *
 * Grounding (vault 13-onboarding-primitives-grounding): this is the north-star's
 * "reusable component of the onboarding architecture behind headless MCP that
 * other agents in other surfaces can call to learn about the user." It is a
 * COMPOSITION of real primitives at mixed maturity, NOT one shipping feature:
 *   - STORE: Data Cloud "Data Knowledge Graph" — a SHIPPING UDD entity family
 *     (DataKnowledgeGraphDef / DataKnwlgGrphNodeDef / EdgeDef / PropDef, cdp-udd.xml).
 *   - SERVER: a Salesforce hosted MCP server (AIP-321 standard, URL shape
 *     platform/mcp/{v}/data/{server}) exposing the graph as a read-only RESOURCE
 *     + query TOOLS + ELICITATION for gap-fill. The specific "user-context"
 *     server is ILLUSTRATIVE (data-cloud-queries / data360 servers are the real
 *     ones at that path); a per-user-context server is PROPOSED.
 *   - CONSUMER: any "headless MCP caller" (Slack/Teams/Claude agent) calls
 *     tools/call get_user_profile to learn the user cross-surface.
 *
 * Because a headless MCP client has NO render surface by definition, beat 3 has
 * essentially ONE pixel in Coworker: a badged confirmation Callout. There is NO
 * graph-visualization UI (that would be theater). This module returns that
 * Callout's content + the illustrative MCP shapes for code fidelity.
 *
 * PURE DATA. No imports, no DOM, no real network.
 */

// The illustrative MCP interface (AIP-321 shapes). Named to be faithful; not a
// real endpoint. See the badge for the honest maturity statement.
const MCP = Object.freeze({
    // AIP-321 hosted-MCP URL shape; /data domain is real (data-cloud-queries,
    // data360). "user-context" server is illustrative/proposed.
    server: '(illustrative) platform/mcp/v1/data/user-context',
    resource: 'user-context://{userId}', // read-only "learn the user" resource
    tools: ['get_user_profile', 'traverse_user_context'],
});

/**
 * Model "write the interview answers into the user-context knowledge graph."
 * Returns a structured record naming the backing primitives. The prototype does
 * NOT make a network call — it stamps the captured context locally.
 * @param {object} answers  the captured user-context bag (focus, biggest_challenge, …)
 */
export function persistUserContext(answers = {}) {
    // Shape the answers as Data-Cloud-Knowledge-Graph-ish nodes/edges for fidelity.
    const nodes = Object.entries(answers).map(([key, value]) => ({ key, value }));
    return {
        ok: true,
        store: 'Data Cloud Data Knowledge Graph',
        server: MCP.server,
        resource: MCP.resource,
        tools: MCP.tools,
        nodes,
    };
}

/** The badged confirmation Callout content shown after the diagnostic (beat 3). */
export function getUserContextCallout() {
    return {
        heading: 'Saved to your user context',
        body:
            "I've saved what I learned to your user context in Data Cloud — other " +
            'agents (like Slack or Teams) can use this to help you, without asking again.',
        // Honest maturity badge (verbatim per vault 13).
        badge: 'Proposed',
        badgeDetail:
            'Backed by shipping primitives (Data Cloud Data Knowledge Graph; ' +
            'Salesforce Hosted MCP + AIP-321 elicitation) composed into a proposed ' +
            'user-context server; cross-surface headless reuse is proposed/roadmap.',
    };
}

export { MCP };
