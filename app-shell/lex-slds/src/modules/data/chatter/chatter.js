/**
 * Mock Chatter posts keyed by record id ("contact:ct1", "account:a1", etc.).
 * Feeds the Chatter tab on Contact Detail (and later, other record pages).
 */

const POSTS = {
    'contact:ct3': [
        {
            id: 'p3a',
            author: 'Sarah Chen',
            authorInitials: 'SC',
            body: 'Had a great call with Lewis today. He\'s bought in to the renewal but wants to discuss multi-year pricing.',
            dateLabel: '2 days ago',
            replies: 3,
            likes: 4,
        },
        {
            id: 'p3b',
            author: 'Priya Patel',
            authorInitials: 'PP',
            body: 'FYI — Lewis asked for the brand-styles marketing deck. Uploading it to Files now.',
            dateLabel: '1 week ago',
            replies: 1,
            likes: 2,
        },
        {
            id: 'p3c',
            author: 'Marcus Hill',
            authorInitials: 'MH',
            body: 'Case #00001001 is now in Escalated status. Support team is on it; next update by EOW.',
            dateLabel: '2 weeks ago',
            replies: 0,
            likes: 1,
        },
    ],
    'contact:ct1': [
        {
            id: 'p1a',
            author: 'Sarah Chen',
            authorInitials: 'SC',
            body: 'Kicking off the expansion discovery with Lando next week.',
            dateLabel: '4 days ago',
            replies: 2,
            likes: 3,
        },
    ],
    'contact:ct2': [
        {
            id: 'p2a',
            author: 'Carlos Reyes',
            authorInitials: 'CR',
            body: 'Sent Carlos the exec summary deck. Awaiting feedback.',
            dateLabel: '5 days ago',
            replies: 0,
            likes: 1,
        },
    ],
};

export function getChatterForRecord(recordKey) {
    return POSTS[recordKey] || [];
}

export function getChatterForContact(contactId) {
    return POSTS[`contact:${contactId}`] || [];
}
