/**
 * Mock news items per account. Feeds the Contact Detail "News" tab.
 */

const NEWS = {
    a1: [
        { id: 'n1a', headline: 'Global Media signs multi-year content partnership', source: 'Bloomberg', dateLabel: '2 days ago', url: '#' },
        { id: 'n1b', headline: 'Q1 ad revenue up 18% year over year', source: 'AdAge', dateLabel: '1 week ago', url: '#' },
        { id: 'n1c', headline: 'Global Media announces streaming platform redesign', source: 'Variety', dateLabel: '3 weeks ago', url: '#' },
    ],
    a2: [
        { id: 'n2a', headline: 'Acme acquires logistics provider for $120M', source: 'Wall Street Journal', dateLabel: '4 days ago', url: '#' },
        { id: 'n2b', headline: 'Acme CEO on the supply chain outlook', source: 'CNBC', dateLabel: '2 weeks ago', url: '#' },
    ],
    a3: [
        { id: 'n3a', headline: 'Pinnacle Corp hires new CTO', source: 'TechCrunch', dateLabel: '5 days ago', url: '#' },
    ],
};

export function getNewsForAccount(accountId) {
    return NEWS[accountId] || [];
}
