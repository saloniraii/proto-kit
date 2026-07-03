/**
 * coworkerWrapUp — the completion / wrap-up content (downstream beat 7). The
 * reference's "You've done it all" summary + the 4 "what next" re-entry cards
 * that loop the session back into the surface rather than dead-ending.
 *
 * Grounding (vault 15 + re-crawl): after the 5-step plan completes, the reference
 * shows a green-check recap of the steps, then "What would you like to do next?"
 * with 4 cards: Set up another goal / Try another walkthrough / Keep learning /
 * I'm all set for now.
 *
 * `getWrapUp(planModel)` derives the recap from the ACTUAL composed plan (so a
 * 4-step or 6-step plan recaps the right steps), keeping the wrap honest to what
 * the user actually did.
 *
 * PURE DATA. No imports, no DOM.
 */

// The 4 what-next re-entry cards (verbatim from the reference).
const WHAT_NEXT = [
    { id: 'another-goal', title: 'Set up another goal', description: 'Configure more features.', iconName: 'utility:add' },
    { id: 'another-walkthrough', title: 'Try another walkthrough', description: 'Explore with guidance.', iconName: 'utility:table' },
    { id: 'keep-learning', title: 'Keep learning', description: 'Learn at your own pace.', iconName: 'utility:education' },
    { id: 'all-set', title: "I'm all set for now", description: 'Dismiss & save progress.', iconName: 'utility:success' },
];

/**
 * Build the wrap-up content from the completed plan model.
 * @param {object} planModel  the engine's getPlanModel() ({ steps:[{label,status}], … }).
 * @returns {{ headline, recap:[{label,done}], prompt, options }}
 */
export function getWrapUp(planModel) {
    const steps = (planModel && planModel.steps) || [];
    const recap = steps.map((s, i) => ({
        label: `Step ${i + 1}: ${s.label}`,
        done: true,
    }));
    return {
        headline: "You've done it all. Here's everything you accomplished:",
        recap,
        prompt: 'What would you like to do next?',
        options: WHAT_NEXT.map((o) => ({ ...o })),
    };
}

export { WHAT_NEXT };
