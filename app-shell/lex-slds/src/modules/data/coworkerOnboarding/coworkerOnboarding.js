/**
 * coworkerOnboarding — the reframed onboarding narrative content: the intake
 * (beat 1) goal cards, and (added in beat 2) the branching diagnostic script.
 *
 * Grounding:
 * - Content/flow: the mariafernanda-arano "Agentic Onboarding Experience"
 *   reference (vault 11-reference-onboarding-spec) — the prior-aligned approach
 *   we're grounding into Coworker. Copy is faithful to that reference.
 * - Components: the Get-Started-Initiative Figma (vault 12) — goal options render
 *   as the `⚡ Nested card` idiom (ui-coworker-goal-card).
 * - Primitives (vault 13): the intake auto-fires via the Agent Script
 *   `start_agent` + `system.messages.welcome` pattern (shipping); goal selection
 *   drives an agent re-render.
 *
 * PURE DATA. No imports, no DOM.
 */

// The agent's opening turn (beat 1). Coworker-branded (not "Agentforce"):
// the whole point of the port is onboarding INSIDE Coworker.
const INTAKE = {
    // Rendered in the greeting agent card.
    greetingTitle: 'Hey {name}! Welcome to Salesforce! 👋',
    greetingBody:
        "I'm Coworker — I'm here to help you get the most out of Salesforce, at " +
        'whatever pace works for you.',
    greetingPrompt: 'Everyone starts somewhere different. How can I help you get started?',
    composerPlaceholder: "Or just tell me in your own words where you're at — I'll take it from there.",
    // The 3 goal cards (⚡ Nested card). Faithful to the reference's 3 goals,
    // Coworker-worded. iconName uses shipping SLDS utility glyphs.
    goals: [
        {
            goalId: 'setup',
            iconName: 'utility:setup_assistant_guide',
            title: 'Help me set up',
            description:
                "I'm ready to start using Salesforce and I need a fast track to get " +
                'my customer data organized to get up and running.',
        },
        {
            goalId: 'scale',
            iconName: 'utility:trending',
            title: 'Show me around',
            description:
                'I want to learn how to use Salesforce effectively to track deals, ' +
                'organize leads, and set my business up for success.',
        },
        {
            goalId: 'unsure',
            iconName: 'utility:help',
            title: 'Not sure',
            description:
                'Ask me some questions and consult me on what features I should ' +
                'set up first to get the most out of Salesforce.',
        },
    ],
};

/** The intake content (deep copy), with {name} resolved to the given first name. */
export function getIntake(firstName) {
    const name = firstName || 'there';
    return {
        greetingTitle: INTAKE.greetingTitle.replace('{name}', `@${name}`),
        greetingBody: INTAKE.greetingBody,
        greetingPrompt: INTAKE.greetingPrompt,
        composerPlaceholder: INTAKE.composerPlaceholder,
        goals: INTAKE.goals.map((g) => ({ ...g })),
    };
}
