/**
 * Mock quotes data. Each quote links to an opportunity (opportunityId) and
 * account (accountId). Status values mirror the default Salesforce Quote
 * process.
 */

const QUOTES = [
    {
        id: 'q1',
        quoteNumber: '00001201',
        name: 'Global Media — Q2 Renewal Quote',
        opportunityId: 'o1',
        accountId: 'a1',
        status: 'Presented',
        totalPrice: 450000,
        expirationDate: '2026-06-15',
        owner: 'Sarah Chen',
        lastModifiedDate: '2026-05-01',
    },
    {
        id: 'q2',
        quoteNumber: '00001202',
        name: 'Global Media — West Coast Expansion Quote',
        opportunityId: 'o2',
        accountId: 'a1',
        status: 'Draft',
        totalPrice: 280000,
        expirationDate: '2026-07-30',
        owner: 'Sarah Chen',
        lastModifiedDate: '2026-04-22',
    },
    {
        id: 'q3',
        quoteNumber: '00001203',
        name: 'Acme — Enterprise License Quote',
        opportunityId: 'o3',
        accountId: 'a2',
        status: 'In Review',
        totalPrice: 1200000,
        expirationDate: '2026-10-15',
        owner: 'Carlos Reyes',
        lastModifiedDate: '2026-04-29',
    },
    {
        id: 'q4',
        quoteNumber: '00001204',
        name: 'Acme — Support Add-on Quote',
        opportunityId: 'o4',
        accountId: 'a2',
        status: 'Accepted',
        totalPrice: 95000,
        expirationDate: '2026-03-31',
        owner: 'Carlos Reyes',
        lastModifiedDate: '2026-03-12',
    },
    {
        id: 'q5',
        quoteNumber: '00001205',
        name: 'Proseware — Consulting Quote',
        opportunityId: 'o10',
        accountId: 'a10',
        status: 'Accepted',
        totalPrice: 310000,
        expirationDate: '2026-03-15',
        owner: 'Priya Patel',
        lastModifiedDate: '2026-02-28',
    },
];

const STATUSES = ['Draft', 'In Review', 'Presented', 'Accepted', 'Rejected'];

export function getAllQuotes() {
    return [...QUOTES];
}

export function getQuoteById(id) {
    return QUOTES.find((q) => q.id === id) || null;
}

export function getQuotesByOpportunityId(opportunityId) {
    return QUOTES.filter((q) => q.opportunityId === opportunityId);
}

export { STATUSES };
