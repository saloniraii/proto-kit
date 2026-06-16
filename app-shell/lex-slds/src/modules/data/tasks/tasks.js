/**
 * Tasks mock data. Unified events + tasks + logged calls surface — feeds
 * the activity timeline. Each item links to a contact and optionally an
 * opportunity / account. `type` drives icon + timeline lane.
 *
 * Today = 2026-05-05 (per plan file).
 * Upcoming = dateISO >= today; Past = dateISO < today.
 */

const TASKS = [
    // --- upcoming (next ~14 days) ---
    {
        id: 't1',
        type: 'event',
        iconName: 'standard:event',
        subject: 'Q2 business review with Lewis',
        contactId: 'ct3',
        accountId: 'a1',
        opportunityId: 'o1',
        dateISO: '2026-05-07',
        dateLabel: 'Thu, May 7 · 2:00 PM',
        description: 'Review Q2 pipeline and forecast with Lewis Mansell.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't2',
        type: 'task',
        iconName: 'standard:task',
        subject: 'Send follow-up proposal',
        contactId: 'ct3',
        accountId: 'a1',
        opportunityId: 'o1',
        dateISO: '2026-05-08',
        dateLabel: 'Fri, May 8',
        description: 'Email the revised pricing proposal discussed on Tuesday.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't3',
        type: 'call',
        iconName: 'standard:log_a_call',
        subject: 'Check-in call — renewal timeline',
        contactId: 'ct1',
        accountId: 'a1',
        opportunityId: 'o2',
        dateISO: '2026-05-12',
        dateLabel: 'Tue, May 12 · 10:30 AM',
        description: 'Monthly check-in with Lando Voss on west coast expansion.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't4',
        type: 'task',
        iconName: 'standard:task',
        subject: 'Prepare Acme executive deck',
        contactId: 'ct2',
        accountId: 'a2',
        opportunityId: 'o3',
        dateISO: '2026-05-14',
        dateLabel: 'Thu, May 14',
        description: 'Build the executive summary deck for the Acme QBR.',
        assignee: 'Carlos Reyes',
    },

    // --- past (inside the last ~60 days) ---
    {
        id: 't5',
        type: 'call',
        iconName: 'standard:log_a_call',
        subject: 'Follow-up call',
        contactId: 'ct3',
        accountId: 'a1',
        opportunityId: 'o1',
        dateISO: '2026-05-02',
        dateLabel: 'Fri, May 2',
        description: 'Discussed renewal timeline and next steps.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't6',
        type: 'email',
        iconName: 'standard:email',
        subject: 'Proposal sent',
        contactId: 'ct3',
        accountId: 'a1',
        opportunityId: 'o1',
        dateISO: '2026-04-28',
        dateLabel: 'Mon, Apr 28',
        description: 'Sent updated pricing proposal via email.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't7',
        type: 'event',
        iconName: 'standard:event',
        subject: 'Quarterly review meeting',
        contactId: 'ct3',
        accountId: 'a1',
        dateISO: '2026-04-21',
        dateLabel: 'Mon, Apr 21',
        description: 'Reviewed Q4 results and Q1 goals.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't8',
        type: 'call',
        iconName: 'standard:log_a_call',
        subject: 'Introductory call',
        contactId: 'ct3',
        accountId: 'a1',
        dateISO: '2026-04-05',
        dateLabel: 'Sun, Apr 5',
        description: 'Initial discovery call to understand requirements.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't9',
        type: 'email',
        iconName: 'standard:email',
        subject: 'Welcome kit delivered',
        contactId: 'ct1',
        accountId: 'a1',
        dateISO: '2026-04-15',
        dateLabel: 'Wed, Apr 15',
        description: 'Sent onboarding kit with account setup instructions.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't10',
        type: 'task',
        iconName: 'standard:task',
        subject: 'Collect expansion requirements',
        contactId: 'ct1',
        accountId: 'a1',
        opportunityId: 'o2',
        dateISO: '2026-04-18',
        dateLabel: 'Sat, Apr 18',
        description: 'Document the west coast expansion requirements.',
        assignee: 'Sarah Chen',
    },
    {
        id: 't11',
        type: 'call',
        iconName: 'standard:log_a_call',
        subject: 'Exec alignment call',
        contactId: 'ct2',
        accountId: 'a2',
        opportunityId: 'o3',
        dateISO: '2026-04-29',
        dateLabel: 'Tue, Apr 29',
        description: 'Aligned with Carlos on timing and budget.',
        assignee: 'Carlos Reyes',
    },
    {
        id: 't12',
        type: 'email',
        iconName: 'standard:email',
        subject: 'Proposal feedback requested',
        contactId: 'ct2',
        accountId: 'a2',
        dateISO: '2026-04-24',
        dateLabel: 'Fri, Apr 24',
        description: 'Asked Carlos for feedback on the updated proposal.',
        assignee: 'Carlos Reyes',
    },
    {
        id: 't13',
        type: 'event',
        iconName: 'standard:event',
        subject: 'Pinnacle pilot kickoff',
        contactId: 'ct7',
        accountId: 'a3',
        opportunityId: 'o5',
        dateISO: '2026-04-30',
        dateLabel: 'Wed, Apr 30',
        description: 'Kicked off the Pinnacle Corp pilot engagement.',
        assignee: 'Priya Patel',
    },
];

export function getAllTasks() {
    return [...TASKS];
}

export function getTasksByContactId(contactId) {
    return TASKS.filter((t) => t.contactId === contactId);
}

export function getTasksByAccountId(accountId) {
    return TASKS.filter((t) => t.accountId === accountId);
}

/**
 * Split tasks into upcoming + past relative to a reference date (ISO string).
 * Upcoming includes today. Items sorted ascending (nearest first) for upcoming
 * and descending (most recent first) for past — matches Salesforce conventions.
 */
export function splitTasksForTimeline(tasks, todayISO) {
    const upcoming = [];
    const past = [];
    for (const t of tasks) {
        if (t.dateISO >= todayISO) upcoming.push(t);
        else past.push(t);
    }
    upcoming.sort((a, b) => a.dateISO.localeCompare(b.dateISO));
    past.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
    return { upcoming, past };
}
