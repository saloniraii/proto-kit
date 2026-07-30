/**
 * Call Library mock data for the Momentum experience.
 *
 * Ported from the River Rush prototype's three static-resource JSON files
 * (callLibraryUpcomingData, callLibraryRecordedData, callLibraryCollectionsData).
 * Row shapes are preserved verbatim so the ported components need no data-shape
 * changes:
 *   - Upcoming rows carry isToday/isThisWeek/needsAttention + record/visibleToTeam.
 *   - Recorded rows carry scope ('my' | 'team' | 'company') + context + duration.
 *   - Collections wrap their own calls[] (duration, no scope).
 *
 * The prototype's Recorded time ranges were nonsensical (end before start,
 * mismatched AM/PM). They've been normalized to plausible business-hours ranges
 * while transcribing; duration is the authoritative length and is unchanged.
 */

const UPCOMING_CALLS = [
    {
        id: '1',
        type: 'video',
        date: '2 Jun 2026',
        time: '9:00 AM - 9:30 AM',
        title: 'Acme Pricing Sync',
        relatedTo: { label: 'Acme Q3 Renewal/2-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'BH', color: '#9061F9', name: 'Brian Harris', role: 'Economic Buyer', isExternal: true },
            { initials: 'TH', color: '#3BB4A1', name: 'Taylor Hunt', role: 'Sales Engineer', isExternal: false },
            { initials: 'GB', color: '#4CAF50', name: 'Grace Bell', role: 'Champion', isExternal: true }
        ],
        overflow: 12,
        record: 'on',
        visibleToTeam: false,
        isToday: true,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '2',
        type: 'phone',
        date: '2 Jun 2026',
        time: '11:00 AM - 11:30 AM',
        title: 'Globex Discovery Call',
        relatedTo: { label: 'Globex Expansion/4-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'JH', color: '#9061F9', name: 'Jordan Hayes', role: 'Procurement', isExternal: true }
        ],
        overflow: 0,
        record: 'on',
        visibleToTeam: true,
        isToday: true,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '3',
        type: 'video',
        date: '2 Jun 2026',
        time: '1:30 PM - 2:30 PM',
        title: 'Initech MSA Review',
        relatedTo: { label: 'Initech Platform/1-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'BH', color: '#9061F9', name: 'Brian Harris', role: 'Champion', isExternal: true },
            { initials: 'CS', color: '#3BB4A1', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false },
            { initials: 'JT', color: '#FFCA28', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 2,
        record: 'on',
        visibleToTeam: false,
        isToday: true,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '4',
        type: 'video',
        date: '2 Jun 2026',
        time: '4:00 PM - 4:30 PM',
        title: 'Stark Industries Recap',
        relatedTo: null,
        missMapped: true,
        // No CRM record mapped — Related To shows the "Record Needs Mapping" badge.
        needsMapping: true,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'XL', color: '#9061F9', name: 'Xavier Lee', role: 'Champion', isExternal: true },
            { initials: 'CS', color: '#3BB4A1', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 0,
        record: 'on',
        visibleToTeam: false,
        isToday: true,
        isThisWeek: true,
        needsAttention: true
    },
    {
        id: '5',
        type: 'video',
        date: '3 Jun 2026',
        time: '10:00 AM - 11:00 AM',
        title: 'Wayne Enterprises Kickoff',
        relatedTo: { label: 'Wayne Cloud Migration/3-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'BH', color: '#9061F9', name: 'Brian Harris', role: 'Champion', isExternal: true },
            { initials: 'RM', color: '#E57373', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false },
            { initials: 'TH', color: '#3BB4A1', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false }
        ],
        overflow: 5,
        record: 'on',
        visibleToTeam: true,
        isToday: false,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '6',
        type: 'phone',
        date: '3 Jun 2026',
        time: '2:00 PM - 2:30 PM',
        title: 'Umbrella Corp Renewal Check-in',
        relatedTo: { label: 'Umbrella Renewal/2-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'JT', color: '#FFCA28', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 0,
        record: 'on',
        visibleToTeam: false,
        isToday: false,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '7',
        type: 'video',
        date: '4 Jun 2026',
        time: '9:30 AM - 10:00 AM',
        title: 'Hooli Roadmap Sync',
        relatedTo: { label: 'Hooli Platform/5-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'GB', color: '#4CAF50', name: 'Grace Bell', role: 'Champion', isExternal: true },
            { initials: 'BH', color: '#9061F9', name: 'Brian Harris', role: 'Champion', isExternal: true },
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'RM', color: '#E57373', name: 'Riley Morgan', role: 'Account Owner', isExternal: false }
        ],
        overflow: 1,
        record: 'off',
        visibleToTeam: false,
        isToday: false,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '8',
        type: 'video',
        date: '4 Jun 2026',
        time: '1:00 PM - 1:45 PM',
        title: 'Pied Piper Technical Deep Dive',
        relatedTo: { label: 'Pied Piper Compression/1-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TH', color: '#3BB4A1', name: 'Taylor Hunt', role: 'Sales Engineer', isExternal: false },
            { initials: 'CS', color: '#3BB4A1', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'JT', color: '#FFCA28', name: 'Jamie Torres', role: 'Champion', isExternal: true }
        ],
        overflow: 3,
        record: 'on',
        visibleToTeam: true,
        isToday: false,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '9',
        type: 'video',
        date: '5 Jun 2026',
        time: '11:00 AM - 12:00 PM',
        title: 'Massive Dynamic Quarterly Review',
        relatedTo: { label: 'Massive Dynamic QBR/2-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Sales Manager', isExternal: false },
            { initials: 'RM', color: '#E57373', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false },
            { initials: 'BH', color: '#9061F9', name: 'Brian Harris', role: 'Champion', isExternal: true },
            { initials: 'GB', color: '#4CAF50', name: 'Grace Bell', role: 'Champion', isExternal: true }
        ],
        overflow: 8,
        record: 'on',
        visibleToTeam: false,
        isToday: false,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '10',
        type: 'phone',
        date: '5 Jun 2026',
        time: '3:30 PM - 4:00 PM',
        title: 'Cyberdyne Procurement Call',
        relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
        missMapped: false,
        // A record IS mapped, but the system flags it as low-confidence / possibly
        // incorrect — Related To shows the link plus a trailing warning icon.
        mappingUncertain: true,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Sales Manager', isExternal: false },
            { initials: 'JH', color: '#9061F9', name: 'Jordan Hayes', role: 'Procurement', isExternal: true }
        ],
        overflow: 0,
        record: 'on',
        visibleToTeam: false,
        isToday: false,
        isThisWeek: true,
        needsAttention: true
    },
    {
        id: '11',
        type: 'video',
        date: '6 Jun 2026',
        time: '10:00 AM - 10:45 AM',
        title: 'Soylent Corp Onboarding Sync',
        relatedTo: { label: 'Soylent Onboarding/3-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TH', color: '#3BB4A1', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false },
            { initials: 'GB', color: '#4CAF50', name: 'Grace Bell', role: 'Champion', isExternal: true },
            { initials: 'BH', color: '#9061F9', name: 'Brian Harris', role: 'Champion', isExternal: true }
        ],
        overflow: 0,
        record: 'on',
        visibleToTeam: true,
        isToday: false,
        isThisWeek: true,
        needsAttention: false
    },
    {
        id: '12',
        type: 'video',
        date: '6 Jun 2026',
        time: '2:00 PM - 3:00 PM',
        title: 'Tyrell Corp Executive Review',
        relatedTo: { label: 'Tyrell Enterprise/4-2026', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'RM', color: '#E57373', name: 'Riley Morgan', role: 'Account Owner', isExternal: false },
            { initials: 'JT', color: '#FFCA28', name: 'Jamie Torres', role: 'Champion', isExternal: true },
            { initials: 'CS', color: '#3BB4A1', name: 'Casey Silva', role: 'Account Owner', isExternal: false }
        ],
        overflow: 4,
        record: 'on',
        visibleToTeam: false,
        isToday: false,
        isThisWeek: true,
        needsAttention: false
    }
];

const RECORDED_CALLS = [
    {
        id: 'rec-1',
        daysAgo: 0,
        type: 'video',
        date: '24 May 2026',
        time: '1:30 PM - 2:10 PM',
        title: 'Team Daily Sync (Insights team)',
        relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'CS', color: '#9061F9', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'JT', color: '#3BB4A1', name: 'Jamie Torres', role: 'Champion', isExternal: true },
            { initials: 'GT', color: '#4CAF50', name: 'Grey Taylor', role: 'Account Owner', isExternal: false }
        ],
        overflow: 2,
        context: 'Genius Solutions mentions missing key features for two years',
        duration: '32:21',
        scope: 'my'
    },
    {
        id: 'rec-2',
        daysAgo: 1,
        type: 'phone',
        date: '23 April 2026',
        time: '11:45 AM - 12:45 PM',
        title: 'Dunder Mifflin Sales Sync',
        relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'RM', color: '#9061F9', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false },
            { initials: 'KL', color: '#9061F9', name: 'Kelly Lane', role: 'Account Owner', isExternal: false },
            { initials: 'PO', color: '#42A5F5', name: 'Parker Oliver', role: 'Economic Buyer', isExternal: true },
            { initials: 'GB', color: '#9061F9', name: 'Grace Bell', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 0,
        context: 'Technical buyer asked about SSO integration timeline and SCIM support',
        duration: '1:02:47',
        scope: 'my'
    },
    {
        id: 'rec-3',
        daysAgo: 3,
        type: 'phone',
        date: '24 May 2026',
        time: '2:00 PM - 2:40 PM',
        title: 'Massive Dynamic QBR',
        relatedTo: null,
        missMapped: true,
        participants: [
            { initials: 'LP', color: '#4CAF50', name: 'Logan Price', role: 'Champion', isExternal: true },
            { initials: 'PO', color: '#E57373', name: 'Parker Oliver', role: 'Procurement', isExternal: true },
            { initials: 'CS', color: '#9061F9', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false },
            { initials: 'BH', color: '#4CAF50', name: 'Brian Harris', role: 'Champion', isExternal: true }
        ],
        overflow: 0,
        context: 'Renewal mentioned at risk pending resolution of platform stability issues',
        duration: '32:21',
        scope: 'my'
    },
    {
        id: 'rec-4',
        daysAgo: 9,
        type: 'video',
        date: '6 March 2026',
        time: '1:15 PM - 1:30 PM',
        title: 'Wonka Industries Pricing',
        relatedTo: { label: 'Ramp RB Duetto/5-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TY', color: '#E57373', name: 'Taylor Young', role: 'Sales Engineer', isExternal: false },
            { initials: 'QR', color: '#EC407A', name: 'Quinn Reed', role: 'Champion', isExternal: true },
            { initials: 'XL', color: '#4CAF50', name: 'Xavier Lee', role: 'Procurement', isExternal: true }
        ],
        overflow: 14,
        context: 'Technical buyer asked about SSO integration timeline and SCIM support',
        duration: '12:34',
        scope: 'my'
    },
    {
        id: 'rec-5',
        daysAgo: 12,
        type: 'video',
        date: '26 May 2026',
        time: '10:30 AM - 11:15 AM',
        title: 'Pied Piper Demo Followup',
        relatedTo: { label: 'Ramp RB Duetto/6-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'XL', color: '#4CAF50', name: 'Xavier Lee', role: 'Champion', isExternal: true },
            { initials: 'QR', color: '#EC407A', name: 'Quinn Reed', role: 'Economic Buyer', isExternal: true },
            { initials: 'KL', color: '#EC407A', name: 'Kelly Lane', role: 'Account Owner', isExternal: false },
            { initials: 'RM', color: '#E57373', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false },
            { initials: 'HK', color: '#26A69A', name: 'Harper King', role: 'Champion', isExternal: true }
        ],
        overflow: 2,
        context: 'Negotiation centered on volume discounting and multi-year incentives',
        duration: '44:08',
        scope: 'my'
    },
    {
        id: 'rec-6',
        daysAgo: 15,
        type: 'phone',
        date: '5 April 2026',
        time: '9:00 AM - 10:15 AM',
        title: 'Tyrell Executive Briefing',
        relatedTo: { label: 'Ramp RB Duetto/7-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'WX', color: '#EC407A', name: 'Wesley Xavier', role: 'Procurement', isExternal: true },
            { initials: 'CS', color: '#E57373', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'XL', color: '#EC407A', name: 'Xavier Lee', role: 'Procurement', isExternal: true },
            { initials: 'HK', color: '#E4A201', name: 'Harper King', role: 'Champion', isExternal: true },
            { initials: 'QR', color: '#9061F9', name: 'Quinn Reed', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 14,
        context: 'Executive sponsor reaffirmed strategic partnership commitment for Q3',
        duration: '32:21',
        scope: 'my'
    },
    {
        id: 'rec-7',
        daysAgo: 0,
        type: 'phone',
        date: '10 May 2026',
        time: '10:45 AM - 12:15 PM',
        title: 'Soylent Onboarding Status',
        relatedTo: { label: 'Ramp RB Duetto/8-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TH', color: '#26A69A', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false },
            { initials: 'EF', color: '#4CAF50', name: 'Emerson Ford', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 0,
        context: 'Technical buyer asked about SSO integration timeline and SCIM support',
        duration: '22:45',
        scope: 'team'
    },
    {
        id: 'rec-8',
        daysAgo: 2,
        type: 'video',
        date: '1 January 2026',
        time: '1:00 PM - 1:30 PM',
        title: 'Dunder Mifflin Sales Sync',
        relatedTo: { label: 'Ramp RB Duetto/9-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'LP', color: '#FF7043', name: 'Logan Price', role: 'Economic Buyer', isExternal: true },
            { initials: 'CS', color: '#9061F9', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false },
            { initials: 'WX', color: '#EC407A', name: 'Wesley Xavier', role: 'Champion', isExternal: true }
        ],
        overflow: 0,
        context: 'Discussion of competitive landscape and feature parity with main rivals',
        duration: '51:30',
        scope: 'team'
    },
    {
        id: 'rec-9',
        daysAgo: 5,
        type: 'phone',
        date: '9 April 2026',
        time: '11:15 AM - 11:45 AM',
        title: 'Dunder Mifflin Sales Sync',
        relatedTo: { label: 'Ramp RB Duetto/1-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'GT', color: '#E4A201', name: 'Grey Taylor', role: 'Sales Manager', isExternal: false },
            { initials: 'JT', color: '#26A69A', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
            { initials: 'LP', color: '#EC407A', name: 'Logan Price', role: 'Champion', isExternal: true },
            { initials: 'CS', color: '#4CAF50', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'GB', color: '#26A69A', name: 'Grace Bell', role: 'Champion', isExternal: true }
        ],
        overflow: 0,
        context: 'Genius Solutions mentions missing key features for two years',
        duration: '18:02',
        scope: 'team'
    },
    {
        id: 'rec-10',
        daysAgo: 10,
        type: 'video',
        date: '3 April 2026',
        time: '1:00 PM - 1:20 PM',
        title: 'Globex Renewal Discussion',
        relatedTo: { label: 'Ramp RB Duetto/2-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'LP', color: '#4CAF50', name: 'Logan Price', role: 'Economic Buyer', isExternal: true },
            { initials: 'WX', color: '#FF7043', name: 'Wesley Xavier', role: 'Procurement', isExternal: true },
            { initials: 'DV', color: '#42A5F5', name: 'Devon Vale', role: 'Procurement', isExternal: true }
        ],
        overflow: 0,
        context: 'Customer raised concerns about pricing tier alignment with usage growth',
        duration: '18:02',
        scope: 'team'
    },
    {
        id: 'rec-11',
        daysAgo: 18,
        type: 'phone',
        date: '14 March 2026',
        time: '9:00 AM - 9:55 AM',
        title: 'LexCorp Implementation Review',
        relatedTo: null,
        missMapped: true,
        participants: [
            { initials: 'GT', color: '#EC407A', name: 'Grey Taylor', role: 'Sales Manager', isExternal: false },
            { initials: 'JT', color: '#FF7043', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
            { initials: 'PO', color: '#3BB4A1', name: 'Parker Oliver', role: 'Economic Buyer', isExternal: true },
            { initials: 'HK', color: '#42A5F5', name: 'Harper King', role: 'Champion', isExternal: true }
        ],
        overflow: 0,
        context: 'Procurement flagged contract redlines on data residency clause',
        duration: '51:30',
        scope: 'team'
    },
    {
        id: 'rec-12',
        daysAgo: 22,
        type: 'video',
        date: '15 May 2026',
        time: '8:00 AM - 9:00 AM',
        title: 'Pied Piper Demo Followup',
        relatedTo: { label: 'Ramp RB Duetto/4-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'PO', color: '#E4A201', name: 'Parker Oliver', role: 'Economic Buyer', isExternal: true },
            { initials: 'XL', color: '#42A5F5', name: 'Xavier Lee', role: 'Champion', isExternal: true },
            { initials: 'BH', color: '#E57373', name: 'Brian Harris', role: 'Economic Buyer', isExternal: true },
            { initials: 'TY', color: '#FF7043', name: 'Taylor Young', role: 'Sales Manager', isExternal: false },
            { initials: 'LP', color: '#E57373', name: 'Logan Price', role: 'Champion', isExternal: true }
        ],
        overflow: 2,
        context: 'Executive sponsor reaffirmed strategic partnership commitment for Q3',
        duration: '51:30',
        scope: 'team'
    },
    {
        id: 'rec-13',
        daysAgo: 33,
        type: 'video',
        date: '10 April 2026',
        time: '8:00 AM - 8:45 AM',
        title: 'Wayne Cloud Migration Sync',
        relatedTo: { label: 'Ramp RB Duetto/5-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'BH', color: '#3BB4A1', name: 'Brian Harris', role: 'Champion', isExternal: true },
            { initials: 'EF', color: '#9061F9', name: 'Emerson Ford', role: 'Sales Engineer', isExternal: false },
            { initials: 'CS', color: '#26A69A', name: 'Casey Silva', role: 'Account Owner', isExternal: false }
        ],
        overflow: 0,
        context: 'Champion confirmed budget approval for FY27 expansion across regions',
        duration: '44:08',
        scope: 'team'
    },
    {
        id: 'rec-14',
        daysAgo: 40,
        type: 'video',
        date: '8 January 2026',
        time: '9:45 AM - 10:05 AM',
        title: 'Stark Industries Rollout',
        relatedTo: { label: 'Ramp RB Duetto/6-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'GB', color: '#42A5F5', name: 'Grace Bell', role: 'Champion', isExternal: true },
            { initials: 'JT', color: '#3BB4A1', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
            { initials: 'RM', color: '#E57373', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false }
        ],
        overflow: 2,
        context: 'Technical buyer asked about SSO integration timeline and SCIM support',
        duration: '18:02',
        scope: 'team'
    },
    {
        id: 'rec-15',
        daysAgo: 47,
        type: 'video',
        date: '20 February 2026',
        time: '9:15 AM - 9:30 AM',
        title: 'Acme Q3 Pipeline Review',
        relatedTo: { label: 'Ramp RB Duetto/7-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'JH', color: '#FF7043', name: 'Jordan Hayes', role: 'Economic Buyer', isExternal: true },
            { initials: 'TH', color: '#EC407A', name: 'Taylor Hunt', role: 'Sales Engineer', isExternal: false },
            { initials: 'TY', color: '#E57373', name: 'Taylor Young', role: 'Sales Manager', isExternal: false }
        ],
        overflow: 5,
        context: 'Executive sponsor reaffirmed strategic partnership commitment for Q3',
        duration: '12:34',
        scope: 'team'
    },
    {
        id: 'rec-16',
        daysAgo: 54,
        type: 'video',
        date: '22 March 2026',
        time: '10:30 AM - 11:15 AM',
        title: 'Dunder Mifflin Sales Sync',
        relatedTo: { label: 'Ramp RB Duetto/8-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'GB', color: '#EC407A', name: 'Grace Bell', role: 'Champion', isExternal: true },
            { initials: 'PO', color: '#FF7043', name: 'Parker Oliver', role: 'Procurement', isExternal: true },
            { initials: 'RM', color: '#E57373', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false }
        ],
        overflow: 0,
        context: 'Customer raised concerns about pricing tier alignment with usage growth',
        duration: '44:08',
        scope: 'team'
    },
    {
        id: 'rec-17',
        daysAgo: 0,
        type: 'video',
        date: '1 May 2026',
        time: '10:30 AM - 11:30 AM',
        title: 'Massive Dynamic QBR',
        relatedTo: { label: 'Ramp RB Duetto/9-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'CS', color: '#EC407A', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'KL', color: '#E4A201', name: 'Kelly Lane', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 0,
        context: 'Negotiation centered on volume discounting and multi-year incentives',
        duration: '58:14',
        scope: 'company'
    },
    {
        id: 'rec-18',
        daysAgo: 6,
        type: 'video',
        date: '5 February 2026',
        time: '12:30 PM - 1:00 PM',
        title: 'Wayne Cloud Migration Sync',
        relatedTo: { label: 'Ramp RB Duetto/1-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'GT', color: '#42A5F5', name: 'Grey Taylor', role: 'Account Owner', isExternal: false },
            { initials: 'JH', color: '#26A69A', name: 'Jordan Hayes', role: 'Procurement', isExternal: true },
            { initials: 'HK', color: '#3BB4A1', name: 'Harper King', role: 'Champion', isExternal: true }
        ],
        overflow: 0,
        context: 'Discussion of competitive landscape and feature parity with main rivals',
        duration: '22:45',
        scope: 'company'
    },
    {
        id: 'rec-19',
        daysAgo: 8,
        type: 'video',
        date: '6 May 2026',
        time: '2:15 PM - 2:35 PM',
        title: 'LexCorp Implementation Review',
        relatedTo: { label: 'Ramp RB Duetto/2-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'JT', color: '#4CAF50', name: 'Jamie Torres', role: 'Champion', isExternal: true },
            { initials: 'PO', color: '#4CAF50', name: 'Parker Oliver', role: 'Procurement', isExternal: true },
            { initials: 'QR', color: '#E4A201', name: 'Quinn Reed', role: 'Economic Buyer', isExternal: true },
            { initials: 'JH', color: '#4CAF50', name: 'Jordan Hayes', role: 'Economic Buyer', isExternal: true },
            { initials: 'TH', color: '#42A5F5', name: 'Taylor Hunt', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 0,
        context: 'Procurement flagged contract redlines on data residency clause',
        duration: '18:02',
        scope: 'company'
    },
    {
        id: 'rec-20',
        daysAgo: 14,
        type: 'phone',
        date: '21 March 2026',
        time: '9:30 AM - 10:35 AM',
        title: 'Massive Dynamic QBR',
        relatedTo: null,
        missMapped: true,
        participants: [
            { initials: 'BH', color: '#FFCA28', name: 'Brian Harris', role: 'Champion', isExternal: true },
            { initials: 'GT', color: '#42A5F5', name: 'Grey Taylor', role: 'Sales Manager', isExternal: false },
            { initials: 'MN', color: '#26A69A', name: 'Morgan Nash', role: 'Sales Manager', isExternal: false },
            { initials: 'JH', color: '#EC407A', name: 'Jordan Hayes', role: 'Procurement', isExternal: true }
        ],
        overflow: 0,
        context: 'Renewal mentioned at risk pending resolution of platform stability issues',
        duration: '1:02:47',
        scope: 'company'
    },
    {
        id: 'rec-21',
        daysAgo: 20,
        type: 'phone',
        date: '2 March 2026',
        time: '8:15 AM - 8:50 AM',
        title: 'Hooli Roadmap Alignment',
        relatedTo: { label: 'Ramp RB Duetto/4-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TH', color: '#E57373', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false },
            { initials: 'EF', color: '#42A5F5', name: 'Emerson Ford', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 0,
        context: 'Renewal mentioned at risk pending resolution of platform stability issues',
        duration: '32:21',
        scope: 'company'
    },
    {
        id: 'rec-22',
        daysAgo: 27,
        type: 'phone',
        date: '7 April 2026',
        time: '2:15 PM - 2:55 PM',
        title: 'Dunder Mifflin Sales Sync',
        relatedTo: { label: 'Ramp RB Duetto/5-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TH', color: '#4CAF50', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false },
            { initials: 'WX', color: '#42A5F5', name: 'Wesley Xavier', role: 'Procurement', isExternal: true }
        ],
        overflow: 5,
        context: 'Negotiation centered on volume discounting and multi-year incentives',
        duration: '38:55',
        scope: 'company'
    },
    {
        id: 'rec-23',
        daysAgo: 31,
        type: 'video',
        date: '15 February 2026',
        time: '3:45 PM - 4:50 PM',
        title: 'Wonka Industries Pricing',
        relatedTo: { label: 'Ramp RB Duetto/6-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'CS', color: '#4CAF50', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'JT', color: '#3BB4A1', name: 'Jamie Torres', role: 'Champion', isExternal: true },
            { initials: 'TH', color: '#E4A201', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false },
            { initials: 'LP', color: '#E4A201', name: 'Logan Price', role: 'Champion', isExternal: true }
        ],
        overflow: 0,
        context: 'Customer requested deep dive into roadmap for AI-driven automation',
        duration: '1:02:47',
        scope: 'company'
    },
    {
        id: 'rec-24',
        daysAgo: 35,
        type: 'video',
        date: '14 February 2026',
        time: '10:45 AM - 11:45 AM',
        title: 'Initech MSA Negotiation',
        relatedTo: { label: 'Ramp RB Duetto/7-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'MN', color: '#3BB4A1', name: 'Morgan Nash', role: 'Sales Manager', isExternal: false },
            { initials: 'JT', color: '#EC407A', name: 'Jamie Torres', role: 'Champion', isExternal: true }
        ],
        overflow: 2,
        context: 'Genius Solutions mentions missing key features for two years',
        duration: '58:14',
        scope: 'company'
    },
    {
        id: 'rec-25',
        daysAgo: 38,
        type: 'video',
        date: '15 May 2026',
        time: '3:30 PM - 4:05 PM',
        title: 'Pied Piper Demo Followup',
        relatedTo: { label: 'Ramp RB Duetto/8-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TY', color: '#E57373', name: 'Taylor Young', role: 'Sales Manager', isExternal: false },
            { initials: 'DV', color: '#EC407A', name: 'Devon Vale', role: 'Economic Buyer', isExternal: true },
            { initials: 'QR', color: '#FF7043', name: 'Quinn Reed', role: 'Champion', isExternal: true },
            { initials: 'RM', color: '#4CAF50', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false },
            { initials: 'JT', color: '#E57373', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 2,
        context: 'Customer raised concerns about pricing tier alignment with usage growth',
        duration: '32:21',
        scope: 'company'
    },
    {
        id: 'rec-26',
        daysAgo: 42,
        type: 'video',
        date: '11 March 2026',
        time: '11:00 AM - 11:30 AM',
        title: 'Pied Piper Demo Followup',
        relatedTo: { label: 'Ramp RB Duetto/9-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'CS', color: '#FFCA28', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false },
            { initials: 'MN', color: '#EC407A', name: 'Morgan Nash', role: 'Sales Manager', isExternal: false },
            { initials: 'LP', color: '#FF7043', name: 'Logan Price', role: 'Champion', isExternal: true }
        ],
        overflow: 2,
        context: 'Genius Solutions mentions missing key features for two years',
        duration: '27:13',
        scope: 'company'
    },
    {
        id: 'rec-27',
        daysAgo: 45,
        type: 'video',
        date: '25 February 2026',
        time: '1:30 PM - 1:55 PM',
        title: 'LexCorp Implementation Review',
        relatedTo: { label: 'Ramp RB Duetto/1-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'HK', color: '#E57373', name: 'Harper King', role: 'Champion', isExternal: true },
            { initials: 'WX', color: '#42A5F5', name: 'Wesley Xavier', role: 'Procurement', isExternal: true },
            { initials: 'JT', color: '#FF7043', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
            { initials: 'DV', color: '#E4A201', name: 'Devon Vale', role: 'Economic Buyer', isExternal: true },
            { initials: 'LP', color: '#42A5F5', name: 'Logan Price', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 0,
        context: 'Renewal mentioned at risk pending resolution of platform stability issues',
        duration: '22:45',
        scope: 'company'
    },
    {
        id: 'rec-28',
        daysAgo: 49,
        type: 'video',
        date: '20 April 2026',
        time: '2:00 PM - 2:45 PM',
        title: 'Wonka Industries Pricing',
        relatedTo: { label: 'Ramp RB Duetto/2-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'BH', color: '#FFCA28', name: 'Brian Harris', role: 'Economic Buyer', isExternal: true },
            { initials: 'RM', color: '#4CAF50', name: 'Riley Morgan', role: 'Account Owner', isExternal: false },
            { initials: 'XL', color: '#FF7043', name: 'Xavier Lee', role: 'Procurement', isExternal: true }
        ],
        overflow: 0,
        context: 'Technical buyer asked about SSO integration timeline and SCIM support',
        duration: '44:08',
        scope: 'company'
    },
    {
        id: 'rec-29',
        daysAgo: 52,
        type: 'video',
        date: '9 February 2026',
        time: '8:30 AM - 8:55 AM',
        title: 'Massive Dynamic QBR',
        relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'BH', color: '#4CAF50', name: 'Brian Harris', role: 'Champion', isExternal: true },
            { initials: 'AG', color: '#4CAF50', name: 'Alice Green', role: 'Account Owner', isExternal: false }
        ],
        overflow: 0,
        context: 'Negotiation centered on volume discounting and multi-year incentives',
        duration: '22:45',
        scope: 'company'
    },
    {
        id: 'rec-30',
        daysAgo: 56,
        type: 'video',
        date: '16 April 2026',
        time: '1:15 PM - 2:20 PM',
        title: 'Pied Piper Demo Followup',
        relatedTo: { label: 'Ramp RB Duetto/4-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TY', color: '#9061F9', name: 'Taylor Young', role: 'Sales Manager', isExternal: false },
            { initials: 'TH', color: '#26A69A', name: 'Taylor Hunt', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 0,
        context: 'Procurement flagged contract redlines on data residency clause',
        duration: '1:02:47',
        scope: 'company'
    },
    {
        id: 'rec-31',
        daysAgo: 60,
        type: 'video',
        date: '23 February 2026',
        time: '9:15 AM - 9:55 AM',
        title: 'Oscorp Discovery Call',
        relatedTo: { label: 'Ramp RB Duetto/5-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'JH', color: '#42A5F5', name: 'Jordan Hayes', role: 'Economic Buyer', isExternal: true },
            { initials: 'HK', color: '#FFCA28', name: 'Harper King', role: 'Procurement', isExternal: true }
        ],
        overflow: 0,
        context: 'Executive sponsor reaffirmed strategic partnership commitment for Q3',
        duration: '38:55',
        scope: 'company'
    },
    {
        id: 'rec-32',
        daysAgo: 63,
        type: 'phone',
        date: '27 February 2026',
        time: '3:15 PM - 3:50 PM',
        title: 'Acme Q3 Pipeline Review',
        relatedTo: { label: 'Ramp RB Duetto/6-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'WX', color: '#42A5F5', name: 'Wesley Xavier', role: 'Champion', isExternal: true },
            { initials: 'HK', color: '#26A69A', name: 'Harper King', role: 'Procurement', isExternal: true },
            { initials: 'DV', color: '#E57373', name: 'Devon Vale', role: 'Procurement', isExternal: true },
            { initials: 'QR', color: '#FFCA28', name: 'Quinn Reed', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 0,
        context: 'Customer raised concerns about pricing tier alignment with usage growth',
        duration: '32:21',
        scope: 'company'
    },
    {
        id: 'rec-33',
        daysAgo: 67,
        type: 'phone',
        date: '25 April 2026',
        time: '1:15 PM - 2:00 PM',
        title: 'Wonka Industries Pricing',
        relatedTo: { label: 'Ramp RB Duetto/7-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'RM', color: '#EC407A', name: 'Riley Morgan', role: 'Account Owner', isExternal: false },
            { initials: 'GB', color: '#E4A201', name: 'Grace Bell', role: 'Champion', isExternal: true },
            { initials: 'WX', color: '#EC407A', name: 'Wesley Xavier', role: 'Champion', isExternal: true },
            { initials: 'HK', color: '#4CAF50', name: 'Harper King', role: 'Procurement', isExternal: true }
        ],
        overflow: 0,
        context: 'Champion confirmed budget approval for FY27 expansion across regions',
        duration: '44:08',
        scope: 'company'
    },
    {
        id: 'rec-34',
        daysAgo: 70,
        type: 'video',
        date: '25 January 2026',
        time: '8:00 AM - 8:35 AM',
        title: 'Krusty Krab Renewal',
        relatedTo: null,
        missMapped: true,
        participants: [
            { initials: 'JT', color: '#42A5F5', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
            { initials: 'TH', color: '#EC407A', name: 'Taylor Hunt', role: 'Sales Engineer', isExternal: false },
            { initials: 'JH', color: '#FFCA28', name: 'Jordan Hayes', role: 'Economic Buyer', isExternal: true },
            { initials: 'DV', color: '#FFCA28', name: 'Devon Vale', role: 'Economic Buyer', isExternal: true },
            { initials: 'HK', color: '#FF7043', name: 'Harper King', role: 'Champion', isExternal: true }
        ],
        overflow: 0,
        context: 'Procurement flagged contract redlines on data residency clause',
        duration: '32:21',
        scope: 'company'
    },
    {
        id: 'rec-35',
        daysAgo: 74,
        type: 'video',
        date: '24 May 2026',
        time: '10:15 AM - 11:15 AM',
        title: 'Pied Piper Demo Followup',
        relatedTo: { label: 'Ramp RB Duetto/9-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'RM', color: '#4CAF50', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false },
            { initials: 'LP', color: '#E57373', name: 'Logan Price', role: 'Economic Buyer', isExternal: true },
            { initials: 'EF', color: '#4CAF50', name: 'Emerson Ford', role: 'Sales Engineer', isExternal: false },
            { initials: 'TH', color: '#FFCA28', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false },
            { initials: 'GT', color: '#3BB4A1', name: 'Grey Taylor', role: 'Sales Manager', isExternal: false }
        ],
        overflow: 0,
        context: 'Genius Solutions mentions missing key features for two years',
        duration: '58:14',
        scope: 'company'
    },
    {
        id: 'rec-36',
        daysAgo: 78,
        type: 'video',
        date: '2 March 2026',
        time: '10:45 AM - 11:15 AM',
        title: 'Wayne Cloud Migration Sync',
        relatedTo: { label: 'Ramp RB Duetto/1-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'LP', color: '#FF7043', name: 'Logan Price', role: 'Economic Buyer', isExternal: true },
            { initials: 'TH', color: '#FF7043', name: 'Taylor Hunt', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 2,
        context: 'Technical buyer asked about SSO integration timeline and SCIM support',
        duration: '22:45',
        scope: 'company'
    },
    {
        id: 'rec-37',
        daysAgo: 82,
        type: 'phone',
        date: '28 March 2026',
        time: '9:00 AM - 9:50 AM',
        title: 'Globex Renewal Discussion',
        relatedTo: { label: 'Ramp RB Duetto/2-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'CS', color: '#26A69A', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'JT', color: '#26A69A', name: 'Jamie Torres', role: 'Champion', isExternal: true },
            { initials: 'GT', color: '#26A69A', name: 'Grey Taylor', role: 'Account Owner', isExternal: false },
            { initials: 'MN', color: '#4CAF50', name: 'Morgan Nash', role: 'Account Owner', isExternal: false }
        ],
        overflow: 5,
        context: 'Renewal mentioned at risk pending resolution of platform stability issues',
        duration: '51:30',
        scope: 'company'
    },
    {
        id: 'rec-38',
        daysAgo: 86,
        type: 'phone',
        date: '28 March 2026',
        time: '12:00 PM - 1:05 PM',
        title: 'Wonka Industries Pricing',
        relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'CS', color: '#EC407A', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'TY', color: '#9061F9', name: 'Taylor Young', role: 'Sales Engineer', isExternal: false },
            { initials: 'JT', color: '#3BB4A1', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
            { initials: 'LP', color: '#E4A201', name: 'Logan Price', role: 'Champion', isExternal: true }
        ],
        overflow: 2,
        context: 'Customer requested deep dive into roadmap for AI-driven automation',
        duration: '1:02:47',
        scope: 'company'
    },
    {
        id: 'rec-39',
        daysAgo: 90,
        type: 'video',
        date: '2 March 2026',
        time: '12:30 PM - 12:45 PM',
        title: 'Krusty Krab Renewal',
        relatedTo: { label: 'Ramp RB Duetto/4-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'LP', color: '#EC407A', name: 'Logan Price', role: 'Economic Buyer', isExternal: true },
            { initials: 'PO', color: '#4CAF50', name: 'Parker Oliver', role: 'Economic Buyer', isExternal: true },
            { initials: 'MN', color: '#3BB4A1', name: 'Morgan Nash', role: 'Sales Manager', isExternal: false },
            { initials: 'GT', color: '#E57373', name: 'Grey Taylor', role: 'Sales Manager', isExternal: false }
        ],
        overflow: 0,
        context: 'Customer raised concerns about pricing tier alignment with usage growth',
        duration: '12:34',
        scope: 'company'
    },
    {
        id: 'rec-40',
        daysAgo: 95,
        type: 'video',
        date: '20 March 2026',
        time: '10:00 AM - 11:05 AM',
        title: 'Umbrella Account Review',
        relatedTo: { label: 'Ramp RB Duetto/5-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'QR', color: '#26A69A', name: 'Quinn Reed', role: 'Champion', isExternal: true },
            { initials: 'CS', color: '#E57373', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false },
            { initials: 'BH', color: '#E4A201', name: 'Brian Harris', role: 'Champion', isExternal: true },
            { initials: 'MN', color: '#9061F9', name: 'Morgan Nash', role: 'Account Owner', isExternal: false },
            { initials: 'GB', color: '#4CAF50', name: 'Grace Bell', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 14,
        context: 'Negotiation centered on volume discounting and multi-year incentives',
        duration: '1:02:47',
        scope: 'company'
    },
    {
        id: 'rec-41',
        daysAgo: 100,
        type: 'video',
        date: '19 March 2026',
        time: '10:45 AM - 11:20 AM',
        title: 'Acme Q3 Pipeline Review',
        relatedTo: { label: 'Ramp RB Duetto/6-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'DV', color: '#FFCA28', name: 'Devon Vale', role: 'Economic Buyer', isExternal: true },
            { initials: 'CS', color: '#FFCA28', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
            { initials: 'WX', color: '#9061F9', name: 'Wesley Xavier', role: 'Procurement', isExternal: true },
            { initials: 'JH', color: '#3BB4A1', name: 'Jordan Hayes', role: 'Economic Buyer', isExternal: true },
            { initials: 'MN', color: '#FFCA28', name: 'Morgan Nash', role: 'Account Owner', isExternal: false }
        ],
        overflow: 2,
        context: 'Customer requested deep dive into roadmap for AI-driven automation',
        duration: '32:21',
        scope: 'company'
    },
    {
        id: 'rec-42',
        daysAgo: 105,
        type: 'phone',
        date: '2 January 2026',
        time: '9:30 AM - 10:10 AM',
        title: 'Oscorp Discovery Call',
        relatedTo: { label: 'Ramp RB Duetto/7-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'HK', color: '#42A5F5', name: 'Harper King', role: 'Champion', isExternal: true },
            { initials: 'QR', color: '#E4A201', name: 'Quinn Reed', role: 'Economic Buyer', isExternal: true }
        ],
        overflow: 0,
        context: 'Executive sponsor reaffirmed strategic partnership commitment for Q3',
        duration: '38:55',
        scope: 'company'
    },
    {
        id: 'rec-43',
        daysAgo: 110,
        type: 'phone',
        date: '21 February 2026',
        time: '8:15 AM - 9:05 AM',
        title: 'Bluth Company Forecast Review',
        relatedTo: { label: 'Ramp RB Duetto/8-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'GT', color: '#EC407A', name: 'Grey Taylor', role: 'Account Owner', isExternal: false },
            { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'JT', color: '#EC407A', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
            { initials: 'TY', color: '#42A5F5', name: 'Taylor Young', role: 'Sales Engineer', isExternal: false },
            { initials: 'TH', color: '#9061F9', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false }
        ],
        overflow: 0,
        context: 'Customer raised concerns about pricing tier alignment with usage growth',
        duration: '51:30',
        scope: 'company'
    },
    {
        id: 'rec-44',
        daysAgo: 115,
        type: 'video',
        date: '16 April 2026',
        time: '3:45 PM - 4:45 PM',
        title: 'Stark Industries Rollout',
        relatedTo: { label: 'Ramp RB Duetto/9-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'XL', color: '#3BB4A1', name: 'Xavier Lee', role: 'Procurement', isExternal: true },
            { initials: 'PO', color: '#9061F9', name: 'Parker Oliver', role: 'Procurement', isExternal: true },
            { initials: 'EF', color: '#E57373', name: 'Emerson Ford', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 2,
        context: 'Technical buyer asked about SSO integration timeline and SCIM support',
        duration: '58:14',
        scope: 'company'
    },
    {
        id: 'rec-45',
        daysAgo: 120,
        type: 'video',
        date: '10 May 2026',
        time: '3:15 PM - 3:30 PM',
        title: 'Massive Dynamic QBR',
        relatedTo: { label: 'Ramp RB Duetto/1-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'QR', color: '#4CAF50', name: 'Quinn Reed', role: 'Champion', isExternal: true },
            { initials: 'GB', color: '#42A5F5', name: 'Grace Bell', role: 'Champion', isExternal: true },
            { initials: 'PO', color: '#E4A201', name: 'Parker Oliver', role: 'Procurement', isExternal: true },
            { initials: 'JT', color: '#FFCA28', name: 'Jamie Torres', role: 'Champion', isExternal: true },
            { initials: 'XL', color: '#FF7043', name: 'Xavier Lee', role: 'Champion', isExternal: true }
        ],
        overflow: 14,
        context: 'Renewal mentioned at risk pending resolution of platform stability issues',
        duration: '44:08',
        scope: 'company'
    },
    {
        id: 'rec-46',
        daysAgo: 128,
        type: 'video',
        date: '2 February 2026',
        time: '3:00 PM - 3:45 PM',
        title: 'Wayne Cloud Migration Sync',
        relatedTo: { label: 'Ramp RB Duetto/2-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'AG', color: '#FF7043', name: 'Alice Green', role: 'Account Owner', isExternal: false },
            { initials: 'KL', color: '#E57373', name: 'Kelly Lane', role: 'Account Owner', isExternal: false },
            { initials: 'MN', color: '#FFCA28', name: 'Morgan Nash', role: 'Account Owner', isExternal: false },
            { initials: 'LP', color: '#26A69A', name: 'Logan Price', role: 'Economic Buyer', isExternal: true },
            { initials: 'CS', color: '#42A5F5', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false }
        ],
        overflow: 14,
        context: 'Customer raised concerns about pricing tier alignment with usage growth',
        duration: '38:55',
        scope: 'company'
    },
    {
        id: 'rec-47',
        daysAgo: 135,
        type: 'phone',
        date: '11 February 2026',
        time: '11:30 AM - 12:00 PM',
        title: 'Dunder Mifflin Sales Sync',
        relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'MN', color: '#9061F9', name: 'Morgan Nash', role: 'Sales Manager', isExternal: false },
            { initials: 'GT', color: '#FF7043', name: 'Grey Taylor', role: 'Sales Manager', isExternal: false }
        ],
        overflow: 0,
        context: 'Procurement flagged contract redlines on data residency clause',
        duration: '12:34',
        scope: 'company'
    },
    {
        id: 'rec-48',
        daysAgo: 142,
        type: 'video',
        date: '26 March 2026',
        time: '10:15 AM - 11:00 AM',
        title: 'Globex Renewal Discussion',
        relatedTo: { label: 'Ramp RB Duetto/4-2027', url: '#' },
        missMapped: false,
        participants: [
            { initials: 'TY', color: '#26A69A', name: 'Taylor Young', role: 'Sales Manager', isExternal: false },
            { initials: 'WX', color: '#42A5F5', name: 'Wesley Xavier', role: 'Procurement', isExternal: true },
            { initials: 'CS', color: '#26A69A', name: 'Casey Silva', role: 'Account Owner', isExternal: false }
        ],
        overflow: 14,
        context: 'Champion confirmed budget approval for FY27 expansion across regions',
        duration: '51:30',
        scope: 'company'
    }
];

const COLLECTIONS = [
    {
        id: 'col-1',
        name: 'Star calls',
        iconColor: '#F5B400',
        calls: [
            {
                id: 'col-1-call-0',
                type: 'video',
                date: '8 April 2026',
                time: '1:30 PM - 2:00 PM',
                title: 'Initech MSA Negotiation',
                relatedTo: { label: 'Ramp RB Duetto/1-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'RM', color: '#EC407A', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false },
                    { initials: 'XL', color: '#EC407A', name: 'Xavier Lee', role: 'Champion', isExternal: true }
                ],
                overflow: 0,
                duration: '51:30'
            },
            {
                id: 'col-1-call-1',
                type: 'video',
                date: '26 March 2026',
                time: '10:00 AM - 11:00 AM',
                title: 'Vandelay Industries Demo',
                relatedTo: { label: 'Ramp RB Duetto/2-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'PO', color: '#26A69A', name: 'Parker Oliver', role: 'Economic Buyer', isExternal: true },
                    { initials: 'KL', color: '#FFCA28', name: 'Kelly Lane', role: 'Account Owner', isExternal: false },
                    { initials: 'QR', color: '#9061F9', name: 'Quinn Reed', role: 'Economic Buyer', isExternal: true },
                    { initials: 'GB', color: '#EC407A', name: 'Grace Bell', role: 'Economic Buyer', isExternal: true },
                    { initials: 'CS', color: '#9061F9', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false }
                ],
                overflow: 5,
                duration: '38:55'
            },
            {
                id: 'col-1-call-2',
                type: 'video',
                date: '14 April 2026',
                time: '1:00 PM - 1:15 PM',
                title: 'Hooli Roadmap Alignment',
                relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'QR', color: '#4CAF50', name: 'Quinn Reed', role: 'Champion', isExternal: true },
                    { initials: 'EF', color: '#26A69A', name: 'Emerson Ford', role: 'Sales Engineer', isExternal: false }
                ],
                overflow: 5,
                duration: '12:34'
            },
            {
                id: 'col-1-call-3',
                type: 'video',
                date: '24 February 2026',
                time: '11:30 AM - 12:00 PM',
                title: 'Soylent Onboarding Status',
                relatedTo: null,
                missMapped: true,
                participants: [
                    { initials: 'EF', color: '#9061F9', name: 'Emerson Ford', role: 'Account Owner', isExternal: false },
                    { initials: 'TY', color: '#E4A201', name: 'Taylor Young', role: 'Sales Engineer', isExternal: false },
                    { initials: 'BH', color: '#3BB4A1', name: 'Brian Harris', role: 'Champion', isExternal: true }
                ],
                overflow: 5,
                duration: '44:08'
            },
            {
                id: 'col-1-call-4',
                type: 'video',
                date: '5 March 2026',
                time: '9:30 AM - 10:30 AM',
                title: 'Soylent Onboarding Status',
                relatedTo: { label: 'Ramp RB Duetto/5-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'XL', color: '#3BB4A1', name: 'Xavier Lee', role: 'Procurement', isExternal: true },
                    { initials: 'GB', color: '#EC407A', name: 'Grace Bell', role: 'Economic Buyer', isExternal: true }
                ],
                overflow: 5,
                duration: '27:13'
            },
            {
                id: 'col-1-call-5',
                type: 'video',
                date: '18 February 2026',
                time: '9:15 AM - 9:45 AM',
                title: 'Vandelay Industries Demo',
                relatedTo: { label: 'Ramp RB Duetto/6-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'JH', color: '#3BB4A1', name: 'Jordan Hayes', role: 'Procurement', isExternal: true },
                    { initials: 'DV', color: '#26A69A', name: 'Devon Vale', role: 'Procurement', isExternal: true },
                    { initials: 'BH', color: '#3BB4A1', name: 'Brian Harris', role: 'Economic Buyer', isExternal: true }
                ],
                overflow: 14,
                duration: '44:08'
            }
        ]
    },
    {
        id: 'col-2',
        name: 'Best calls',
        iconColor: '#5B6FD9',
        calls: [
            {
                id: 'col-2-call-0',
                type: 'video',
                date: '24 May 2026',
                time: '1:30 PM - 2:10 PM',
                title: 'Team Daily Sync (Insights team)',
                relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Sales Manager', isExternal: false },
                    { initials: 'CK', color: '#9061F9', name: 'Cameron Kelly', role: 'Sales Engineer', isExternal: false },
                    { initials: 'CS', color: '#3BB4A1', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
                    { initials: 'GT', color: '#4CAF50', name: 'Grey Taylor', role: 'Sales Manager', isExternal: false }
                ],
                overflow: 2,
                duration: '32:21'
            },
            {
                id: 'col-2-call-1',
                type: 'video',
                date: '20 May 2026',
                time: '1:30 PM - 2:10 PM',
                title: 'Team Daily Sync (Insights team)',
                relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'KL', color: '#E57373', name: 'Kelly Lane', role: 'Account Owner', isExternal: false },
                    { initials: 'TY', color: '#3BB4A1', name: 'Taylor Young', role: 'Sales Engineer', isExternal: false },
                    { initials: 'CS', color: '#42A5F5', name: 'Casey Silva', role: 'Account Owner', isExternal: false }
                ],
                overflow: 0,
                duration: '32:21'
            },
            {
                id: 'col-2-call-2',
                type: 'video',
                date: '15 April 2026',
                time: '1:30 PM - 2:10 PM',
                title: 'Team Daily Sync (Insights team)',
                relatedTo: null,
                missMapped: true,
                participants: [
                    { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false },
                    { initials: 'BH', color: '#9061F9', name: 'Brian Harris', role: 'Champion', isExternal: true }
                ],
                overflow: 0,
                duration: '32:21'
            },
            {
                id: 'col-2-call-3',
                type: 'phone',
                date: '10 April 2026',
                time: '1:30 PM - 2:10 PM',
                title: 'Team Daily Sync (Insights team)',
                relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'BH', color: '#E57373', name: 'Brian Harris', role: 'Economic Buyer', isExternal: true },
                    { initials: 'AG', color: '#FF7043', name: 'Alice Green', role: 'Sales Manager', isExternal: false },
                    { initials: 'CS', color: '#42A5F5', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false }
                ],
                overflow: 0,
                duration: '32:21'
            },
            {
                id: 'col-2-call-4',
                type: 'phone',
                date: '24 February 2026',
                time: '1:30 PM - 2:10 PM',
                title: 'Team Daily Sync (Insights team)',
                relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'PO', color: '#42A5F5', name: 'Parker Oliver', role: 'Procurement', isExternal: true },
                    { initials: 'BH', color: '#9061F9', name: 'Brian Harris', role: 'Economic Buyer', isExternal: true },
                    { initials: 'CS', color: '#3BB4A1', name: 'Casey Silva', role: 'Account Owner', isExternal: false },
                    { initials: 'TT', color: '#FFCA28', name: 'Taylor Tate', role: 'Champion', isExternal: true }
                ],
                overflow: 14,
                duration: '32:21'
            }
        ]
    },
    {
        id: 'col-3',
        name: 'Not so important calls',
        iconColor: '#E84B5E',
        calls: [
            {
                id: 'col-3-call-0',
                type: 'video',
                date: '22 February 2026',
                time: '3:00 PM - 3:30 PM',
                title: 'Acme Q3 Pipeline Review',
                relatedTo: { label: 'Ramp RB Duetto/1-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'EF', color: '#E4A201', name: 'Emerson Ford', role: 'Account Owner', isExternal: false },
                    { initials: 'PO', color: '#EC407A', name: 'Parker Oliver', role: 'Economic Buyer', isExternal: true }
                ],
                overflow: 2,
                duration: '22:45'
            },
            {
                id: 'col-3-call-1',
                type: 'video',
                date: '24 February 2026',
                time: '2:00 PM - 3:30 PM',
                title: 'Massive Dynamic QBR',
                relatedTo: { label: 'Ramp RB Duetto/2-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'PO', color: '#E57373', name: 'Parker Oliver', role: 'Procurement', isExternal: true },
                    { initials: 'AG', color: '#9061F9', name: 'Alice Green', role: 'Account Owner', isExternal: false },
                    { initials: 'GT', color: '#26A69A', name: 'Grey Taylor', role: 'Account Owner', isExternal: false },
                    { initials: 'XL', color: '#E4A201', name: 'Xavier Lee', role: 'Procurement', isExternal: true }
                ],
                overflow: 0,
                duration: '44:08'
            },
            {
                id: 'col-3-call-2',
                type: 'video',
                date: '7 May 2026',
                time: '11:30 AM - 12:30 PM',
                title: 'Vandelay Industries Demo',
                relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'XL', color: '#3BB4A1', name: 'Xavier Lee', role: 'Champion', isExternal: true },
                    { initials: 'TY', color: '#3BB4A1', name: 'Taylor Young', role: 'Sales Engineer', isExternal: false },
                    { initials: 'RM', color: '#FF7043', name: 'Riley Morgan', role: 'Account Owner', isExternal: false },
                    { initials: 'JT', color: '#42A5F5', name: 'Jamie Torres', role: 'Champion', isExternal: true },
                    { initials: 'EF', color: '#42A5F5', name: 'Emerson Ford', role: 'Account Owner', isExternal: false }
                ],
                overflow: 14,
                duration: '22:45'
            },
            {
                id: 'col-3-call-3',
                type: 'video',
                date: '15 February 2026',
                time: '11:30 AM - 12:00 PM',
                title: 'Initech MSA Negotiation',
                relatedTo: { label: 'Ramp RB Duetto/4-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'DV', color: '#FF7043', name: 'Devon Vale', role: 'Economic Buyer', isExternal: true },
                    { initials: 'TY', color: '#EC407A', name: 'Taylor Young', role: 'Sales Manager', isExternal: false },
                    { initials: 'CS', color: '#E4A201', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false },
                    { initials: 'RM', color: '#9061F9', name: 'Riley Morgan', role: 'Account Owner', isExternal: false },
                    { initials: 'GT', color: '#FFCA28', name: 'Grey Taylor', role: 'Sales Manager', isExternal: false }
                ],
                overflow: 5,
                duration: '18:02'
            },
            {
                id: 'col-3-call-4',
                type: 'video',
                date: '21 May 2026',
                time: '11:00 AM - 11:30 AM',
                title: 'Soylent Onboarding Status',
                relatedTo: { label: 'Ramp RB Duetto/5-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'MN', color: '#26A69A', name: 'Morgan Nash', role: 'Sales Manager', isExternal: false },
                    { initials: 'RM', color: '#E4A201', name: 'Riley Morgan', role: 'Sales Manager', isExternal: false },
                    { initials: 'TY', color: '#42A5F5', name: 'Taylor Young', role: 'Sales Manager', isExternal: false },
                    { initials: 'CS', color: '#E4A201', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false }
                ],
                overflow: 0,
                duration: '38:55'
            },
            {
                id: 'col-3-call-5',
                type: 'video',
                date: '6 February 2026',
                time: '2:00 PM - 3:00 PM',
                title: 'Acme Q3 Pipeline Review',
                relatedTo: { label: 'Ramp RB Duetto/6-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'JT', color: '#E57373', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
                    { initials: 'PO', color: '#E57373', name: 'Parker Oliver', role: 'Economic Buyer', isExternal: true },
                    { initials: 'GT', color: '#FFCA28', name: 'Grey Taylor', role: 'Account Owner', isExternal: false },
                    { initials: 'HK', color: '#9061F9', name: 'Harper King', role: 'Procurement', isExternal: true },
                    { initials: 'CS', color: '#EC407A', name: 'Casey Silva', role: 'Account Owner', isExternal: false }
                ],
                overflow: 0,
                duration: '58:14'
            },
            {
                id: 'col-3-call-6',
                type: 'video',
                date: '24 May 2026',
                time: '10:00 AM - 11:00 AM',
                title: 'LexCorp Implementation Review',
                relatedTo: { label: 'Ramp RB Duetto/7-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'KL', color: '#E4A201', name: 'Kelly Lane', role: 'Sales Engineer', isExternal: false },
                    { initials: 'HK', color: '#EC407A', name: 'Harper King', role: 'Champion', isExternal: true },
                    { initials: 'CS', color: '#42A5F5', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false }
                ],
                overflow: 0,
                duration: '38:55'
            }
        ]
    },
    {
        id: 'col-4',
        name: 'Snippets',
        iconColor: '#7DC97D',
        calls: [
            {
                id: 'col-4-call-0',
                type: 'video',
                date: '11 May 2026',
                time: '3:00 PM - 3:30 PM',
                title: 'Dunder Mifflin Sales Sync',
                relatedTo: { label: 'Ramp RB Duetto/1-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'MN', color: '#9061F9', name: 'Morgan Nash', role: 'Sales Manager', isExternal: false },
                    { initials: 'PO', color: '#3BB4A1', name: 'Parker Oliver', role: 'Economic Buyer', isExternal: true },
                    { initials: 'TH', color: '#FF7043', name: 'Taylor Hunt', role: 'Account Owner', isExternal: false },
                    { initials: 'CS', color: '#EC407A', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false }
                ],
                overflow: 0,
                duration: '27:13'
            },
            {
                id: 'col-4-call-1',
                type: 'phone',
                date: '24 May 2026',
                time: '1:30 PM - 2:00 PM',
                title: 'Dunder Mifflin Sales Sync',
                relatedTo: null,
                missMapped: true,
                participants: [
                    { initials: 'TY', color: '#E57373', name: 'Taylor Young', role: 'Sales Manager', isExternal: false },
                    { initials: 'QR', color: '#FFCA28', name: 'Quinn Reed', role: 'Economic Buyer', isExternal: true },
                    { initials: 'JH', color: '#26A69A', name: 'Jordan Hayes', role: 'Economic Buyer', isExternal: true }
                ],
                overflow: 0,
                duration: '44:08'
            },
            {
                id: 'col-4-call-2',
                type: 'video',
                date: '1 March 2026',
                time: '9:30 AM - 10:00 AM',
                title: 'Wonka Industries Pricing',
                relatedTo: { label: 'Ramp RB Duetto/3-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'TH', color: '#9061F9', name: 'Taylor Hunt', role: 'Sales Engineer', isExternal: false },
                    { initials: 'GT', color: '#E4A201', name: 'Grey Taylor', role: 'Account Owner', isExternal: false },
                    { initials: 'DV', color: '#FFCA28', name: 'Devon Vale', role: 'Economic Buyer', isExternal: true },
                    { initials: 'PO', color: '#3BB4A1', name: 'Parker Oliver', role: 'Procurement', isExternal: true }
                ],
                overflow: 14,
                duration: '38:55'
            },
            {
                id: 'col-4-call-3',
                type: 'phone',
                date: '27 March 2026',
                time: '11:30 AM - 12:00 PM',
                title: 'Soylent Onboarding Status',
                relatedTo: { label: 'Ramp RB Duetto/4-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'HK', color: '#E57373', name: 'Harper King', role: 'Procurement', isExternal: true },
                    { initials: 'KL', color: '#42A5F5', name: 'Kelly Lane', role: 'Account Owner', isExternal: false },
                    { initials: 'AG', color: '#42A5F5', name: 'Alice Green', role: 'Account Owner', isExternal: false }
                ],
                overflow: 14,
                duration: '27:13'
            },
            {
                id: 'col-4-call-4',
                type: 'video',
                date: '8 March 2026',
                time: '10:00 AM - 11:30 AM',
                title: 'Initech MSA Negotiation',
                relatedTo: { label: 'Ramp RB Duetto/5-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'MN', color: '#26A69A', name: 'Morgan Nash', role: 'Sales Manager', isExternal: false },
                    { initials: 'AG', color: '#E4A201', name: 'Alice Green', role: 'Account Owner', isExternal: false }
                ],
                overflow: 0,
                duration: '22:45'
            },
            {
                id: 'col-4-call-5',
                type: 'video',
                date: '6 February 2026',
                time: '10:00 AM - 11:30 AM',
                title: 'Initech MSA Negotiation',
                relatedTo: null,
                missMapped: true,
                participants: [
                    { initials: 'BH', color: '#42A5F5', name: 'Brian Harris', role: 'Champion', isExternal: true },
                    { initials: 'EF', color: '#FF7043', name: 'Emerson Ford', role: 'Sales Engineer', isExternal: false }
                ],
                overflow: 0,
                duration: '22:45'
            },
            {
                id: 'col-4-call-6',
                type: 'phone',
                date: '5 February 2026',
                time: '2:00 PM - 2:45 PM',
                title: 'Dunder Mifflin Sales Sync',
                relatedTo: { label: 'Ramp RB Duetto/7-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'JH', color: '#3BB4A1', name: 'Jordan Hayes', role: 'Economic Buyer', isExternal: true },
                    { initials: 'EF', color: '#4CAF50', name: 'Emerson Ford', role: 'Sales Engineer', isExternal: false }
                ],
                overflow: 14,
                duration: '51:30'
            },
            {
                id: 'col-4-call-7',
                type: 'video',
                date: '26 April 2026',
                time: '10:00 AM - 10:45 AM',
                title: 'Initech MSA Negotiation',
                relatedTo: { label: 'Ramp RB Duetto/8-2027', url: '#' },
                missMapped: false,
                participants: [
                    { initials: 'JT', color: '#EC407A', name: 'Jamie Torres', role: 'Economic Buyer', isExternal: true },
                    { initials: 'TY', color: '#EC407A', name: 'Taylor Young', role: 'Sales Engineer', isExternal: false },
                    { initials: 'RM', color: '#EC407A', name: 'Riley Morgan', role: 'Account Owner', isExternal: false },
                    { initials: 'CS', color: '#9061F9', name: 'Casey Silva', role: 'Sales Engineer', isExternal: false },
                    { initials: 'GB', color: '#4CAF50', name: 'Grace Bell', role: 'Economic Buyer', isExternal: true }
                ],
                overflow: 0,
                duration: '58:14'
            }
        ]
    }
];

export function getUpcomingCalls() {
    return UPCOMING_CALLS.map((c) => ({ ...c }));
}

// Recorded calls carry a machine-readable `daysAgo` (0 = today). We derive the
// display `date` string from it against the real current date at load time, so
// the Date Range picklist (Today / Last 7 Days / Last 30 Days) always filters
// against dates that stay honest no matter when the prototype is opened. The
// literal `date` strings in the data are ignored here — daysAgo is authoritative.
const RECORDED_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

function formatRecordedDate(daysAgo) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - daysAgo);
    return `${d.getDate()} ${RECORDED_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function getRecordedCalls() {
    return RECORDED_CALLS.map((c) => ({
        ...c,
        date: typeof c.daysAgo === 'number' ? formatRecordedDate(c.daysAgo) : c.date
    }));
}

export function getCollections() {
    return COLLECTIONS.map((c) => ({ ...c, calls: c.calls.map((call) => ({ ...call })) }));
}
