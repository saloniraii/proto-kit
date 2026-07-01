/**
 * coworkerLanding — the Ask-home landing content, grounded verbatim against
 * SentOS sentos_results/chatLandingPage (p4/262-patch):
 *   - data/labelCombinations.js → the 3 rotating greeting variations (title +
 *     subtitle + input placeholder). The real component picks one at random on
 *     connectedCallback via generateLabelVariation(). Title {0} = user first
 *     name.
 *   - data/promptSuggestions.js → exactly 3 prompt categories rendered as
 *     lightning-button-menu dropdowns (Find / Catch Up / Plan), each with an
 *     icon and 5 canned prompt strings (prefix-icon utility:send). Selecting an
 *     item submits that exact string as the query.
 *
 * PURE DATA. No imports, no DOM. `{0}` in titles is replaced with the first name
 * by the caller.
 */

const LABEL_COMBINATIONS = [
    {
        title: "Hi, {0}. What's on your radar?",
        subtitle: 'Ask a question. See the big picture.',
        placeholder: 'Try "What do I need to know about Acme Corp. before tomorrow’s meeting?"',
    },
    {
        title: 'Hi, {0}. What are you working on?',
        subtitle: "Let's tackle it together. Ask away.",
        placeholder: 'Try "What’s changed with my enterprise accounts since last Wednesday?"',
    },
    {
        title: "Hi, {0}. Let's dive in.",
        subtitle: "Just ask. We're on it.",
        placeholder: 'Try "What’s changed with my top accounts this week?"',
    },
];

// Exactly 3 categories, each a dropdown menu of 5 canned prompts (verbatim
// promptSuggestions.js). iconName is the menu button's icon.
const PROMPT_CATEGORIES = [
    {
        id: 'find',
        label: 'Find',
        iconName: 'utility:ai_search',
        options: [
            'Show me my open opportunities',
            'Find all high-priority cases assigned to me',
            'Show me contacts for my top account',
            'Which cases should I follow up on?',
            'What campaigns are running?',
        ],
    },
    {
        id: 'catch-up',
        label: 'Catch Up',
        iconName: 'utility:work_queue',
        options: [
            'Summarize my most recent case',
            'Catch me up on my key accounts',
            'Summarize changes in my pipeline this month',
            'Show me trending support topics this month',
            'What are my overdue tasks from last week?',
        ],
    },
    {
        id: 'plan',
        label: 'Plan',
        iconName: 'utility:snippet',
        options: [
            'Plan my work for today',
            'Which of my deals are at risk?',
            'Which cases are at risk of missing SLA?',
            'Help me prepare for my next meeting',
            'Do I have enough pipeline to hit my quota this quarter?',
        ],
    },
];

/**
 * Pick one greeting variation, resolving the {0} first-name token. The index is
 * caller-supplied (the viewport derives a stable index — Math.random is
 * unavailable in some contexts and non-deterministic for QA), defaulting to
 * variation 2 ("What are you working on?"), the combo the roadmap references.
 */
export function getLandingGreeting(firstName, index = 1) {
    const combos = LABEL_COMBINATIONS;
    const i = ((index % combos.length) + combos.length) % combos.length;
    const c = combos[i];
    const name = firstName || 'there';
    return {
        title: c.title.replace('{0}', name),
        subtitle: c.subtitle,
        placeholder: c.placeholder,
    };
}

/** The 3 prompt-category dropdown menus (deep-copied). */
export function getPromptCategories() {
    return PROMPT_CATEGORIES.map((cat) => ({
        ...cat,
        options: cat.options.map((label, i) => ({ key: `${cat.id}-${i}`, label, value: label })),
    }));
}

export { LABEL_COMBINATIONS };
