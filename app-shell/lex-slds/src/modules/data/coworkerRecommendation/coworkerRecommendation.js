/**
 * coworkerRecommendation — the "propose a plan" recommendation beat that sits
 * between the diagnostic (beat 2 / context callout beat 3) and the composed plan.
 *
 * Grounding (vault 11 + vault 15-downstream-story-build-spec): the reference
 * shows a short recommendation turn after the interview — "Based on what you told
 * me, I'll propose a plan…" — with two CTAs (accept / adjust). The scale-path
 * variant is a What/Why/Path card branching on the learning-style (Q3) + data
 * (Q4) answers. We collapse both into ONE recommendation card: a headline, a
 * short rationale that reflects the captured answers, an optional What/Why/Path
 * detail, and the two CTAs.
 *
 * PURE DATA. No imports, no DOM. `getRecommendation(userContext)` derives the
 * card content from the captured diagnostic answers so the recommendation reads
 * as reasoned-from-the-interview, not scripted.
 */

// Human-readable fragments keyed by the diagnostic answer values, used to build
// a rationale sentence that reflects what the user actually said.
const FOCUS_PHRASE = {
    sell: 'closing more business',
    support: 'supporting your customers',
    market: 'growing your audience',
    all: 'running the whole customer lifecycle',
};

const CHALLENGE_PHRASE = {
    leads: 'getting more leads in the door',
    pipeline: 'seeing your pipeline clearly',
    followup: 'following up consistently',
    team_align: 'getting your team aligned',
    cases_everywhere: 'wrangling cases from every channel',
    repeat_questions: 'cutting down repeat questions',
    deflect_ai: 'deflecting volume with AI',
    contact_list: 'building a clean contact list',
    no_emails: 'getting your email program going',
    no_metrics: 'seeing what’s working',
};

const LEARNING_PATH = {
    show: 'I’ll show you each step first, then let you try it.',
    try: 'I’ll set you up to learn by doing, hands-on.',
    done: 'I’ll do the heavy lifting and just confirm the key calls with you.',
    both: 'We’ll mix quick demos with hands-on practice.',
};

const DATA_PATH = {
    ready: 'Since your data’s ready, we’ll bring it in early.',
    export: 'We’ll get your data exported and imported as we go.',
    fresh: 'Starting fresh keeps this simple — we’ll build up as you work.',
    unsure: 'We’ll figure out what data you have along the way.',
};

/**
 * Derive the recommendation card content from the captured user context.
 * @param {object} ctx  the diagnostic answers bag (focus, biggest_challenge,
 *                      learning_style, data_ready, team_size).
 * @returns {{headline, rationale, what, why, path, acceptLabel, adjustLabel}}
 */
export function getRecommendation(ctx = {}) {
    const focus = FOCUS_PHRASE[ctx.focus] || 'getting the most out of Salesforce';
    const challenge = CHALLENGE_PHRASE[ctx.biggest_challenge];
    const learning = LEARNING_PATH[ctx.learning_style] || LEARNING_PATH.both;
    const data = DATA_PATH[ctx.data_ready] || '';

    const rationale = challenge
        ? `You told me you’re focused on ${focus}, and that ${challenge} is your ` +
          `biggest gap right now. Here’s a plan built around exactly that.`
        : `You told me you’re focused on ${focus}. Here’s a plan built around that.`;

    return {
        headline:
            'Perfect — based on what you told me, here’s the plan I’d propose.',
        rationale,
        // The What/Why/Path detail (reference scale-path card).
        what: 'A short, guided path — starting with the big picture and working ' +
            'toward getting your first real thing done in Salesforce.',
        why: `${learning} ${data}`.trim(),
        path: 'Each step builds on the last, and you can go at your own pace.',
        acceptLabel: 'This works — let’s go',
        adjustLabel: 'I want to adjust this plan',
    };
}
