import { LightningElement } from 'lwc';

const STATUS = {
    critical: { statusLabel: 'Critical', statusThemeClass: 'slds-badge slds-theme_error' },
    needTuning: { statusLabel: 'Need Tuning', statusThemeClass: 'slds-badge slds-theme_warning' },
    workingWell: { statusLabel: 'Working Well', statusThemeClass: 'slds-badge slds-theme_success' }
};

const ROWS = [
    {
        id: 'theme-1',
        feedbackTheme: 'Emails too long',
        mentionsCount: 14,
        mentionsMax: 25,
        mentionsTrendDirection: 'up',
        mentionsTrendValue: '22%',
        skill: 'Draft Email',
        ...STATUS.critical,
        summary:
            'Reps are consistently asking for shorter first-touch emails, especially for outbound sequences targeting senior decision makers.',
        suggestedTuning:
            'Cap first-touch emails at 80 words. Lead with the trigger event and one clear ask.',
        feedback: [
            {
                key: 'fb-1-1',
                prospect: 'Evelyn Carter',
                rep: 'Emily Torres',
                quote:
                    '"These are good but my reply rates drop on anything past four sentences."',
                date: '3d ago'
            },
            {
                key: 'fb-1-2',
                prospect: 'Sophie Reynolds',
                rep: 'Markus Kim',
                quote:
                    '"First email is doing a discovery call\'s job. I want to lead with one hook, not five."',
                date: '4d ago'
            },
            {
                key: 'fb-1-3',
                prospect: 'Chloe Martinez',
                rep: 'Sydney Webster',
                quote:
                    '"Cut the 2nd paragraph. Keep just the trigger event and the ask."',
                date: '4d ago'
            },
            {
                key: 'fb-1-4',
                prospect: 'Noah Johnson',
                rep: 'Sydney Webster',
                quote:
                    '"Cut the 2nd paragraph. Keep just the trigger event and the ask."',
                date: '4d ago'
            }
        ]
    },
    {
        id: 'theme-2',
        feedbackTheme: 'Wrong cadence',
        mentionsCount: 5,
        mentionsMax: 25,
        mentionsTrendDirection: '',
        mentionsTrendValue: '',
        skill: 'Draft Email',
        ...STATUS.needTuning,
        summary: '———',
        suggestedTuning: 'Route inbound separately',
        feedback: [
            {
                key: 'fb-2-1',
                prospect: 'Adam Rivera',
                rep: 'Priya Shah',
                quote:
                    '"Inbound leads are getting the outbound cadence. Feels off."',
                date: '2d ago'
            },
            {
                key: 'fb-2-2',
                prospect: 'Bella Nguyen',
                rep: 'Markus Kim',
                quote:
                    '"Second touch is landing while the first email is still unopened."',
                date: '3d ago'
            }
        ]
    },
    {
        id: 'theme-3',
        feedbackTheme: 'Multi-thread suggestions',
        mentionsCount: 5,
        mentionsMax: 25,
        mentionsTrendDirection: 'down',
        mentionsTrendValue: '8%',
        skill: 'Find Prospects',
        ...STATUS.workingWell,
        summary: '———',
        suggestedTuning: '',
        feedback: [
            {
                key: 'fb-3-1',
                prospect: 'Nate Foster',
                rep: 'Emily Torres',
                quote:
                    '"Second contact suggestion at the account was on point — pulled them in."',
                date: '1d ago'
            }
        ]
    }
];

export default class OptimizeThemesView extends LightningElement {
    _expandedId = null;

    get rows() {
        return ROWS.map((row, i) => {
            const isExpanded = this._expandedId === row.id;
            return {
                ...row,
                index: i + 1,
                isExpanded,
                chevronIcon: isExpanded
                    ? 'utility:chevrondown'
                    : 'utility:chevronright',
                actionLabel: isExpanded ? 'Edit Instructions' : 'Review Feedback',
                rowClass: `opt-row${isExpanded ? ' opt-row_expanded' : ''}`,
                expandedRowKey: `${row.id}__expanded`
            };
        });
    }

    handleToggleExpand(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        if (!id) return;
        this._expandedId = this._expandedId === id ? null : id;
    }
}
