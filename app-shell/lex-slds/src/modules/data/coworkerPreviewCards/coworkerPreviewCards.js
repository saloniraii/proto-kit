/**
 * coworkerPreviewCards — fixtures for the two Preview-badged response nodes that
 * reproduce gated-off core surfaces:
 *  - chart: the Analytics/Pulse agent metric+chart node (insightsVisualization,
 *    gated behind PulseOnMonarch). Grounded p4/262-patch.
 *  - recordDraft: the agent's read-only "record it proposes to create" preview
 *    (sentos_results/recordDraftCard, gated behind enableAgenticActionsPoc).
 *
 * Both ship in code but are gated OFF, so the prototype surfaces them behind a
 * Preview badge (see ui-coworker-preview-badge). These fixtures feed the
 * respective components' @api contracts verbatim.
 *
 * PURE DATA. No imports, no DOM.
 */

/** Bar-chart metric fixture (matches ui-coworker-chart-card @api). */
export function getChartFixture() {
    return {
        metricLabel: 'Pipeline by Stage',
        banValue: '$1.24M',
        comparison: { label: '12% vs last month', direction: 'up' },
        spec: {
            vizHint: 'bar',
            type: 'discreteCategories',
            objects: [
                {
                    data: [
                        ['Prospecting', 420000],
                        ['Qualification', 310000],
                        ['Proposal', 280000],
                        ['Negotiation', 150000],
                        ['Closed Won', 80000],
                    ],
                },
            ],
        },
    };
}

/** Read-only record-draft fixture (matches ui-coworker-record-draft-card @api).
 *  Uses the same sample record shape the shipped component's test exercises
 *  (Opportunity + Acme Corporation + Prospecting). */
export function getRecordDraftFixture() {
    return {
        objectLabel: 'Opportunity',
        iconUrl: '',
        iconBgColor: 'FCB95B',
        nameField: 'Name',
        fields: {
            Name: { apiName: 'Name', label: 'Opportunity Name', value: 'Agentforce 100X', displayValue: 'Agentforce 100X' },
            AccountId: { apiName: 'AccountId', label: 'Account', value: '001xx', displayValue: 'Acme Corporation' },
            Amount: { apiName: 'Amount', label: 'Amount', value: '75000', displayValue: '$75,000' },
            StageName: { apiName: 'StageName', label: 'Stage', value: 'Prospecting', displayValue: 'Prospecting' },
            CloseDate: { apiName: 'CloseDate', label: 'Close Date', value: '2026-09-30', displayValue: 'Sep 30, 2026' },
        },
    };
}
