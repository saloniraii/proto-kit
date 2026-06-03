/**
 * Mock reports catalog. Matches the Salesforce Reports standard-object shape
 * used by the Reports list home.
 *
 * Folder values mirror the canonical buckets: "Private Reports", "Public
 * Reports", "Unfiled Public Reports", plus sample domain folders.
 */

const REPORTS = [
    {
        id: 'r1',
        name: 'Opportunities Closing This Quarter',
        folder: 'Sales and Support Reports',
        format: 'Summary',
        lastRun: '2026-05-02',
        createdBy: 'Sarah Chen',
        subscribed: true,
    },
    {
        id: 'r2',
        name: 'Top 10 Accounts by Revenue',
        folder: 'Sales and Support Reports',
        format: 'Tabular',
        lastRun: '2026-04-30',
        createdBy: 'Sarah Chen',
        subscribed: false,
    },
    {
        id: 'r3',
        name: 'New Leads This Month',
        folder: 'Lead Reports',
        format: 'Summary',
        lastRun: '2026-05-04',
        createdBy: 'Marcus Hill',
        subscribed: true,
    },
    {
        id: 'r4',
        name: 'Cases by Priority',
        folder: 'Service Reports',
        format: 'Matrix',
        lastRun: '2026-05-01',
        createdBy: 'Marcus Hill',
        subscribed: false,
    },
    {
        id: 'r5',
        name: 'Win/Loss Analysis',
        folder: 'Sales and Support Reports',
        format: 'Summary',
        lastRun: '2026-04-28',
        createdBy: 'Priya Patel',
        subscribed: false,
    },
    {
        id: 'r6',
        name: 'Pipeline by Stage and Owner',
        folder: 'Sales and Support Reports',
        format: 'Joined',
        lastRun: '2026-05-03',
        createdBy: 'Sarah Chen',
        subscribed: true,
    },
    {
        id: 'r7',
        name: 'My Open Tasks',
        folder: 'Private Reports',
        format: 'Tabular',
        lastRun: '2026-05-04',
        createdBy: 'Sarah Chen',
        subscribed: false,
    },
    {
        id: 'r8',
        name: 'Closed Cases by Resolution Time',
        folder: 'Service Reports',
        format: 'Summary',
        lastRun: '2026-04-25',
        createdBy: 'Marcus Hill',
        subscribed: false,
    },
];

export function getAllReports() {
    return [...REPORTS];
}

export function getReportById(id) {
    return REPORTS.find((r) => r.id === id) || null;
}
