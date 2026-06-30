import LightningDatatable from 'lightning/datatable';
import qualificationBadgeTemplate from './qualificationBadgeTemplate.html';
import flagMenuTemplate from './flagMenuTemplate.html';
import sentimentIconTemplate from './sentimentIconTemplate.html';
import channelIconTemplate from './channelIconTemplate.html';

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
        }
    };
}
