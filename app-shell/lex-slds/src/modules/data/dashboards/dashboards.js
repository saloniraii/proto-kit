/**
 * Mock dashboards catalog.
 */

const DASHBOARDS = [
    {
        id: 'd1',
        name: 'Sales Overview',
        folder: 'Sales and Support Dashboards',
        lastViewed: '2026-05-04',
        createdBy: 'Sarah Chen',
        componentCount: 8,
        subscribed: true,
    },
    {
        id: 'd2',
        name: 'Service KPIs',
        folder: 'Service Dashboards',
        lastViewed: '2026-05-03',
        createdBy: 'Marcus Hill',
        componentCount: 6,
        subscribed: false,
    },
    {
        id: 'd3',
        name: 'Pipeline Health',
        folder: 'Sales and Support Dashboards',
        lastViewed: '2026-05-02',
        createdBy: 'Priya Patel',
        componentCount: 10,
        subscribed: true,
    },
    {
        id: 'd4',
        name: 'Marketing Funnel',
        folder: 'Marketing Dashboards',
        lastViewed: '2026-04-29',
        createdBy: 'Priya Patel',
        componentCount: 5,
        subscribed: false,
    },
];

export function getAllDashboards() {
    return [...DASHBOARDS];
}

export function getDashboardById(id) {
    return DASHBOARDS.find((d) => d.id === id) || null;
}
