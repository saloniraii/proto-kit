import LightningDatatable from 'lightning/datatable';
import statusBadgeTemplate from './statusBadgeTemplate.html';
import convsBadgeTemplate from './convsBadgeTemplate.html';
import fixBadgeTemplate from './fixBadgeTemplate.html';

export default class AnalyzeClustersDatatable extends LightningDatatable {
    static customTypes = {
        statusBadge: {
            template: statusBadgeTemplate,
            standardCellLayout: true,
            typeAttributes: ['label', 'themeClass']
        },
        convsBadge: {
            template: convsBadgeTemplate,
            standardCellLayout: true,
            typeAttributes: ['count', 'rowId', 'clusterName', 'category']
        },
        fixBadge: {
            template: fixBadgeTemplate,
            standardCellLayout: true,
            typeAttributes: ['label', 'hasFix']
        }
    };
}
