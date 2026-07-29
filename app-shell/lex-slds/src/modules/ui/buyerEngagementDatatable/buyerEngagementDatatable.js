import LightningDatatable from 'lightning/datatable';
import qualificationBadgeTemplate from './qualificationBadgeTemplate.html';
import flagMenuTemplate from './flagMenuTemplate.html';
import sentimentIconTemplate from './sentimentIconTemplate.html';
import channelIconTemplate from './channelIconTemplate.html';
import pillContainerTemplate from './pillContainerTemplate.html';
import namePreviewTemplate from './namePreviewTemplate.html';
import mentionsBarTemplate from './mentionsBarTemplate.html';
import iconTextTemplate from './iconTextTemplate.html';
import nextOutreachTemplate from './nextOutreachTemplate.html';
import lastOutreachTemplate from './lastOutreachTemplate.html';

export default class BuyerEngagementDatatable extends LightningDatatable {
    static customTypes = {
        qualificationBadge: {
            template: qualificationBadgeTemplate,
            standardCellLayout: true,
            typeAttributes: ['label', 'themeClass']
        },
        sentimentIcon: {
            template: sentimentIconTemplate,
            standardCellLayout: true,
            typeAttributes: ['iconName', 'alternativeText', 'title', 'iconStyle']
        },
        channelIcon: {
            template: channelIconTemplate,
            standardCellLayout: true,
            typeAttributes: ['iconName', 'alternativeText', 'title', 'iconStyle']
        },
        flagMenu: {
            template: flagMenuTemplate,
            standardCellLayout: false,
            typeAttributes: ['alternativeText']
        },
        pillContainer: {
            template: pillContainerTemplate,
            standardCellLayout: true,
            typeAttributes: ['pills']
        },
        namePreview: {
            template: namePreviewTemplate,
            standardCellLayout: true,
            typeAttributes: ['label', 'url', 'recordId']
        },
        mentionsBar: {
            template: mentionsBarTemplate,
            standardCellLayout: true,
            typeAttributes: ['count', 'maxCount', 'trendDirection', 'trendValue']
        },
        iconText: {
            template: iconTextTemplate,
            standardCellLayout: true,
            typeAttributes: ['iconName', 'iconSize', 'iconStyle', 'text']
        },
        nextOutreach: {
            template: nextOutreachTemplate,
            standardCellLayout: true,
            typeAttributes: [
                'iconName',
                'text',
                'priority',
                'scheduledDate',
                'showPriority'
            ]
        },
        lastOutreach: {
            template: lastOutreachTemplate,
            standardCellLayout: true,
            typeAttributes: [
                'iconName',
                'text',
                'showError',
                'errorTitle',
                'errorDate',
                'errorBody'
            ]
        }
    };
}
