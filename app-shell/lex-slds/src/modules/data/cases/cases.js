/**
 * Cases mock data. Linked to accounts and (sometimes) contacts.
 */

const CASES = [
    {
        id: 'c1',
        caseNumber: '00001001',
        subject: 'Login issue after password reset',
        status: 'Working',
        priority: 'High',
        accountId: 'a1',
        contactId: 'ct3',
        owner: 'Marcus Hill',
        createdDate: '2026-04-25',
        lastModifiedDate: '2026-04-30',
        origin: 'Email',
    },
    {
        id: 'c2',
        caseNumber: '00001002',
        subject: 'Feature request: CSV export',
        status: 'New',
        priority: 'Medium',
        accountId: 'a1',
        contactId: 'ct1',
        owner: 'Marcus Hill',
        createdDate: '2026-04-28',
        lastModifiedDate: '2026-04-28',
        origin: 'Web',
    },
    {
        id: 'c3',
        caseNumber: '00001003',
        subject: 'Billing discrepancy for April invoice',
        status: 'Escalated',
        priority: 'High',
        accountId: 'a2',
        contactId: 'ct6',
        owner: 'Marcus Hill',
        createdDate: '2026-04-22',
        lastModifiedDate: '2026-05-01',
        origin: 'Phone',
    },
    {
        id: 'c4',
        caseNumber: '00001004',
        subject: 'Integration not syncing',
        status: 'Closed',
        priority: 'Medium',
        accountId: 'a2',
        contactId: 'ct4',
        owner: 'Priya Patel',
        createdDate: '2026-03-14',
        lastModifiedDate: '2026-03-20',
        origin: 'Email',
    },
    {
        id: 'c5',
        caseNumber: '00001005',
        subject: 'Training session request',
        status: 'Working',
        priority: 'Low',
        accountId: 'a3',
        contactId: 'ct7',
        owner: 'Sarah Chen',
        createdDate: '2026-04-26',
        lastModifiedDate: '2026-04-29',
        origin: 'Web',
    },
    {
        id: 'c6',
        caseNumber: '00001006',
        subject: 'API rate limit exceeded',
        status: 'New',
        priority: 'High',
        accountId: 'a5',
        contactId: null,
        owner: 'Marcus Hill',
        createdDate: '2026-05-01',
        lastModifiedDate: '2026-05-01',
        origin: 'Email',
    },
    {
        id: 'c7',
        caseNumber: '00001007',
        subject: 'Dashboard rendering error in Firefox',
        status: 'Working',
        priority: 'Medium',
        accountId: 'a10',
        contactId: null,
        owner: 'Marcus Hill',
        createdDate: '2026-04-20',
        lastModifiedDate: '2026-04-27',
        origin: 'Web',
    },
    {
        id: 'c8',
        caseNumber: '00001008',
        subject: 'Contract renewal question',
        status: 'Closed',
        priority: 'Low',
        accountId: 'a4',
        contactId: null,
        owner: 'Sarah Chen',
        createdDate: '2026-03-30',
        lastModifiedDate: '2026-04-02',
        origin: 'Phone',
    },
];

export function getAllCases() {
    return [...CASES];
}

export function getCaseById(id) {
    return CASES.find((c) => c.id === id) || null;
}

export function getCasesByAccountId(accountId) {
    return CASES.filter((c) => c.accountId === accountId);
}

export function getCasesByContactId(contactId) {
    return CASES.filter((c) => c.contactId === contactId);
}
