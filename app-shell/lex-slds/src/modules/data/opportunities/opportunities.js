/**
 * Opportunities mock data. Each opportunity is linked to an account (accountId)
 * and optionally a primary contact (contactId). Stage values mirror the
 * default Salesforce opportunity process.
 */

const STAGES = [
    'Qualification',
    'Needs Analysis',
    'Value Proposition',
    'Proposal',
    'Negotiation',
    'Closed Won',
    'Closed Lost',
];

const OPPORTUNITIES = [
    {
        id: 'o1',
        name: 'Global Media — Q2 Renewal',
        accountId: 'a1',
        contactId: 'ct3',
        stage: 'Negotiation',
        amount: 450000,
        closeDate: '2026-06-30',
        probability: 75,
        owner: 'Sarah Chen',
        lastModifiedDate: '2026-05-01',
    },
    {
        id: 'o2',
        name: 'Global Media — West Coast Expansion',
        accountId: 'a1',
        contactId: 'ct1',
        stage: 'Proposal',
        amount: 280000,
        closeDate: '2026-07-15',
        probability: 60,
        owner: 'Sarah Chen',
        lastModifiedDate: '2026-04-22',
    },
    {
        id: 'o3',
        name: 'Acme — Enterprise License',
        accountId: 'a2',
        contactId: 'ct2',
        stage: 'Value Proposition',
        amount: 1200000,
        closeDate: '2026-09-30',
        probability: 40,
        owner: 'Carlos Reyes',
        lastModifiedDate: '2026-04-29',
    },
    {
        id: 'o4',
        name: 'Acme — Support Add-on',
        accountId: 'a2',
        contactId: 'ct6',
        stage: 'Closed Won',
        amount: 95000,
        closeDate: '2026-03-12',
        probability: 100,
        owner: 'Carlos Reyes',
        lastModifiedDate: '2026-03-12',
    },
    {
        id: 'o5',
        name: 'Pinnacle Corp — Pilot',
        accountId: 'a3',
        contactId: 'ct7',
        stage: 'Qualification',
        amount: 60000,
        closeDate: '2026-08-01',
        probability: 20,
        owner: 'Priya Patel',
        lastModifiedDate: '2026-04-18',
    },
    {
        id: 'o6',
        name: 'Contoso — Annual Subscription',
        accountId: 'a5',
        contactId: null,
        stage: 'Needs Analysis',
        amount: 720000,
        closeDate: '2026-10-15',
        probability: 35,
        owner: 'Priya Patel',
        lastModifiedDate: '2026-04-30',
    },
    {
        id: 'o7',
        name: 'Northwind — Seasonal Campaign',
        accountId: 'a4',
        contactId: null,
        stage: 'Proposal',
        amount: 180000,
        closeDate: '2026-05-30',
        probability: 55,
        owner: 'Sarah Chen',
        lastModifiedDate: '2026-04-25',
    },
    {
        id: 'o8',
        name: 'Fabrikam — Discovery',
        accountId: 'a6',
        contactId: null,
        stage: 'Qualification',
        amount: 0,
        closeDate: '2026-12-01',
        probability: 10,
        owner: 'Marcus Hill',
        lastModifiedDate: '2026-04-10',
    },
    {
        id: 'o9',
        name: 'Adventure Works — Midwest Rollout',
        accountId: 'a7',
        contactId: null,
        stage: 'Needs Analysis',
        amount: 220000,
        closeDate: '2026-08-20',
        probability: 30,
        owner: 'Marcus Hill',
        lastModifiedDate: '2026-04-19',
    },
    {
        id: 'o10',
        name: 'Proseware — Consulting Services',
        accountId: 'a10',
        contactId: null,
        stage: 'Closed Won',
        amount: 310000,
        closeDate: '2026-02-28',
        probability: 100,
        owner: 'Priya Patel',
        lastModifiedDate: '2026-02-28',
    },
    {
        id: 'o11',
        name: 'Tailspin Toys — Holiday Bundle',
        accountId: 'a8',
        contactId: null,
        stage: 'Closed Lost',
        amount: 85000,
        closeDate: '2025-12-15',
        probability: 0,
        owner: 'Carlos Reyes',
        lastModifiedDate: '2025-12-15',
    },
    {
        id: 'o12',
        name: 'Wingtip — Starter Package',
        accountId: 'a9',
        contactId: null,
        stage: 'Proposal',
        amount: 42000,
        closeDate: '2026-06-01',
        probability: 50,
        owner: 'Sarah Chen',
        lastModifiedDate: '2026-04-21',
    },
];

export function getAllOpportunities() {
    return [...OPPORTUNITIES];
}

export function getOpportunityById(id) {
    return OPPORTUNITIES.find((o) => o.id === id) || null;
}

export function getOpportunitiesByAccountId(accountId) {
    return OPPORTUNITIES.filter((o) => o.accountId === accountId);
}

export function getOpportunitiesByContactId(contactId) {
    return OPPORTUNITIES.filter((o) => o.contactId === contactId);
}

export { STAGES };
