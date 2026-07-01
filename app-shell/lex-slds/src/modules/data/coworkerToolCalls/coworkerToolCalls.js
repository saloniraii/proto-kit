/**
 * coworkerToolCalls — per-step tool-call fixtures for the SentOS tool-batch
 * idiom (ui-coworker-tool-batch / ui-coworker-tool-row).
 *
 * Grounded (codesearch p4/262-patch, sentos_results/toolBatch + toolMessage):
 * during agent work the response thread shows a SET of tool-use rows — a
 * category icon + a server-authored description + a trailing spinner (running)
 * or "{n} results" (complete). Categories map to fixed icons (search→ai_search,
 * action→task, etc.). These fixtures give each onboarding step a short, faithful
 * tool run: a read/search tool that returns a count, then an action tool that
 * performs the enablement. The viewport ticks them running → complete.
 *
 * Shape per tool: { id, category, description, runningDescription, count }.
 * The viewport supplies `status` ('running' | 'complete') as it advances.
 *
 * PURE DATA. No imports, no DOM.
 */

const TOOLS_BY_STEP = {
    'step-eac': [
        {
            id: 'eac-detect',
            category: 'search',
            runningDescription: 'Checking your connected email provider',
            description: 'Checked your connected email provider',
            count: 1,
        },
        {
            id: 'eac-enable',
            category: 'action',
            runningDescription: 'Turning on Einstein Activity Capture',
            description: 'Turned on Einstein Activity Capture',
            count: null,
        },
    ],
    'step-eci': [
        {
            id: 'eci-scan',
            category: 'search',
            runningDescription: 'Finding recorded calls to analyze',
            description: 'Found recorded calls to analyze',
            count: 12,
        },
        {
            id: 'eci-enable',
            category: 'action',
            runningDescription: 'Turning on Conversation Insights',
            description: 'Turned on Conversation Insights',
            count: null,
        },
    ],
};

/** Tool fixtures for a step id, or an empty list. Deep-copied so the viewport
 *  can layer transient `status` without mutating the fixture. */
export function getToolCallsForStep(stepId) {
    const tools = TOOLS_BY_STEP[stepId] || [];
    return tools.map((t) => ({ ...t }));
}
