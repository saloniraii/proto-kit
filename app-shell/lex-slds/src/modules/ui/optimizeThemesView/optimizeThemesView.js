import { LightningElement } from 'lwc';

const COLUMNS = [
    {
        label: 'Feedback Theme',
        fieldName: 'feedbackThemeUrl',
        type: 'url',
        sortable: true,
        initialWidth: 220,
        typeAttributes: { label: { fieldName: 'feedbackTheme' }, target: '_self' }
    },
    {
        label: 'Mentions',
        type: 'mentionsBar',
        initialWidth: 220,
        typeAttributes: {
            count: { fieldName: 'mentionsCount' },
            maxCount: { fieldName: 'mentionsMax' },
            trendDirection: { fieldName: 'mentionsTrendDirection' },
            trendValue: { fieldName: 'mentionsTrendValue' }
        }
    },
    { label: 'Skill', fieldName: 'skill', sortable: true, initialWidth: 160 },
    {
        label: 'Status',
        type: 'qualificationBadge',
        initialWidth: 140,
        typeAttributes: {
            label: { fieldName: 'statusLabel' },
            themeClass: { fieldName: 'statusThemeClass' }
        }
    },
    {
        label: 'Summary',
        fieldName: 'summary',
        wrapText: true,
        initialWidth: 360
    }
];

const STATUS = {
    critical: { statusLabel: 'Critical', statusThemeClass: 'slds-badge slds-theme_error' },
    needTuning: { statusLabel: 'Need Tuning', statusThemeClass: 'slds-badge slds-theme_warning' },
    workingWell: { statusLabel: 'Working Well', statusThemeClass: 'slds-badge slds-theme_success' }
};

const ROWS = [
    {
        id: 'theme-1',
        feedbackTheme: 'Emails too long',
        feedbackThemeUrl: '#',
        mentionsCount: 14,
        mentionsMax: 25,
        mentionsTrendDirection: 'up',
        mentionsTrendValue: '22%',
        skill: 'Draft Email',
        ...STATUS.critical,
        summary: 'Reps are consistently asking for shorter first-touch emails, especially for outbound sequences targeting senior decision makers.'
    },
    {
        id: 'theme-2',
        feedbackTheme: 'Wrong cadence',
        feedbackThemeUrl: '#',
        mentionsCount: 5,
        mentionsMax: 25,
        mentionsTrendDirection: '',
        mentionsTrendValue: '',
        skill: 'Draft Email',
        ...STATUS.needTuning,
        summary: '———'
    },
    {
        id: 'theme-3',
        feedbackTheme: 'Multi-thread suggestions',
        feedbackThemeUrl: '#',
        mentionsCount: 5,
        mentionsMax: 25,
        mentionsTrendDirection: 'down',
        mentionsTrendValue: '8%',
        skill: 'Find Prospects',
        ...STATUS.workingWell,
        summary: '———'
    }
];

export default class OptimizeThemesView extends LightningElement {
    columns = COLUMNS;
    rows = ROWS;

    handleRowAction(event) {
        event.stopPropagation();
    }
}
