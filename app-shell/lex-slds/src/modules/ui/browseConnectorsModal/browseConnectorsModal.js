import LightningModal from 'lightning/modal';

const CONNECTORS = [
    { id: '15five', name: '15Five', icon: 'letter', letter: '5', tone: 'fivefive', description: 'Connect to an external 15Five account. Perform tasks like creating High Fives, editing users, and retrieving check-' },
    { id: 'ably-control', name: 'Ably Control', icon: 'letter', letter: 'A', tone: 'ablyControl', beta: true, description: 'Universal Connectivity connector for the Ably Control REST API' },
    { id: 'ably-platform', name: 'Ably Platform', icon: 'letter', letter: 'A', tone: 'ablyPlatform', beta: true, description: 'Universal Connectivity connector for the Ably Platform REST API' },
    { id: 'abstract-company', name: 'Abstract - Company Enrichment', icon: 'square', tone: 'abstractGreen', description: 'Connect to an external Abstract API account. Performs task to validate the company details from domain' },
    { id: 'abstract-email', name: 'Abstract - Email Validator', icon: 'envelope', tone: 'abstractTeal', description: 'Connect to an external Abstract API Email Validation account. Perform tasks like validating email addresses.' },
    { id: 'abstract-phone', name: 'Abstract - Phone Validator', icon: 'check', tone: 'abstractTeal', description: 'Connect to an external Abstract API Phone Validation account. Perform tasks like validating phone numbers.' },
    { id: 'acronis', name: 'Acronis Cyber Protect', icon: 'letter', letter: 'A', tone: 'acronis', description: 'Connect to an external Acronis Cyber Protect account. Perform tasks like managing agent updates or creating' },
    { id: 'activecampaign', name: 'ActiveCampaign', icon: 'plug', tone: 'activeCampaign', description: 'Connect with ActiveCampaign SaaS to manage marketing and sales automation.' },
    { id: 'activityinfo', name: 'ActivityInfo', icon: 'square', tone: 'activityInfo', beta: true, description: 'Universal Connectivity connector for ActivityInfo API' },
    { id: 'adobe-analytics', name: 'Adobe Analytics', icon: 'plug', tone: 'adobeAnalytics', description: 'Integrate with the Adobe Analytics APIs to access and manage annotations, calculated metrics, date ranges,' },
    { id: 'adobe-experience', name: 'Adobe Experience Platform', icon: 'letter', letter: 'A', tone: 'adobeExperience', description: "Adobe Experience Platform (AEP) is Adobe's cloud-based customer data platform (CDP) that unifies customer data" },
    { id: 'adobe-marketo', name: 'Adobe Marketo Engage', icon: 'marketo', tone: 'adobeMarketo', description: 'Connect to an external Adobe Marketo account. Perform tasks like syncing leads and activating smart campaigns.' },
    { id: 'adobe-target-admin', name: 'Adobe Target Admin', icon: 'plug', tone: 'adobeTarget', description: 'Integrate with the Adobe Target Admin APIs to create and manage A/B and Experience Targeting activities,' },
    { id: 'adobe-target-profile', name: 'Adobe Target Profile', icon: 'plug', tone: 'adobeTarget', description: 'Integrate with the Adobe Target Profile APIs to manage visitor profiles, update profile attributes individually or in' },
    { id: 'agilite', name: 'Agilite', icon: 'agilite', tone: 'agilite', beta: true, description: 'Agilite' },
    { id: 'aha', name: 'Aha', icon: 'aha', tone: 'aha', description: 'Connect to Aha! to manage epics, releases, features, and users, including creating, updating, deleting epics;' },
    { id: 'aircall', name: 'Aircall', icon: 'aircall', tone: 'aircall', description: 'Connect to an external Aircall account. Perform tasks like creating or deleting teams, creating contacts, and' },
    { id: 'airtable', name: 'Airtable', icon: 'airtable', tone: 'airtable', description: 'Connect to an external Airtable account. Perform tasks like creating, updating, retrieving, or deleting records, and' },
    { id: 'alertops', name: 'AlertOps', icon: 'alertops', tone: 'alertops', description: 'Connect to an external AlertOps account. Perform tasks like managing workflows, retrieving alerts, or accessing' },
    { id: 'alfresco', name: 'Alfresco', icon: 'alfresco', tone: 'alfresco', description: 'Connect to an external Alfresco account. Perform tasks like creating and deleting groups, managing group' },
    { id: 'ansible', name: 'Ansible', icon: 'letter', letter: 'A', tone: 'ansible', description: 'Connect to an external Ansible account. Perform tasks like running ad-hoc commands, creating and launching' },
    { id: 'anthropic', name: 'Anthropic', icon: 'letter', letter: 'A', tone: 'anthropic', description: 'Connect to an external Anthropic account. Perform tasks like creating messages.' },
    { id: 'asana', name: 'Asana', icon: 'asana', tone: 'asana', description: 'Connect to an external Asana account. Perform tasks like creating projects or updating tasks.' },
    { id: 'assemblyai', name: 'AssemblyAI', icon: 'letter', letter: 'A', tone: 'assemblyai', beta: true, description: 'Universal Connectivity connector for AssemblyAI API' },
    { id: 'aternity', name: 'Aternity', icon: 'riverbed', tone: 'aternity', description: 'aternity' },
    { id: 'attio', name: 'Attio', icon: 'letter', letter: 'A', tone: 'attio', beta: true, description: 'Universal Connectivity connector for Attio CRM' },
    { id: 'auth0', name: 'Auth0', icon: 'auth0', tone: 'auth0', description: 'Connect to an external Auth0 API account. Perform tasks like creating and deleting users, and managing their' },
    { id: 'automox', name: 'Automox', icon: 'automox', tone: 'automox', description: 'Connect to an external Automox account. Perform tasks like managing policies or listing devices.' },
    { id: 'bamboohr', name: 'BambooHR', icon: 'bamboohr', tone: 'bamboohr', description: 'Connect to an external BambooHR account. Perform tasks like Get/ Add/ Update Employees and Goal' },
    { id: 'beauhurst', name: 'Beauhurst', icon: 'beauhurst', tone: 'beauhurst', description: 'Connect to Beauhurst platform that provides data and insights about Companies.' },
];

export default class BrowseConnectorsModal extends LightningModal {
    searchTerm = '';

    get connectorCount() {
        return CONNECTORS.length;
    }

    get connectors() {
        const q = this.searchTerm.trim().toLowerCase();
        const list = q
            ? CONNECTORS.filter((c) => c.name.toLowerCase().includes(q))
            : CONNECTORS;
        return list.map((c) => ({
            ...c,
            iconClass: `bcm-tile__icon bcm-tile__icon_${c.tone}`,
            isLetter: c.icon === 'letter',
            isSquare: c.icon === 'square',
            isEnvelope: c.icon === 'envelope',
            isCheck: c.icon === 'check',
            isPlug: c.icon === 'plug',
            isMarketo: c.icon === 'marketo',
            isAgilite: c.icon === 'agilite',
            isAha: c.icon === 'aha',
            isAircall: c.icon === 'aircall',
            isAirtable: c.icon === 'airtable',
            isAlertops: c.icon === 'alertops',
            isAlfresco: c.icon === 'alfresco',
            isAsana: c.icon === 'asana',
            isRiverbed: c.icon === 'riverbed',
            isAuth0: c.icon === 'auth0',
            isAutomox: c.icon === 'automox',
            isBamboohr: c.icon === 'bamboohr',
            isBeauhurst: c.icon === 'beauhurst',
        }));
    }

    handleSearch(event) {
        this.searchTerm = event.target.value || '';
    }

    handleClose() {
        this.close({ action: 'close' });
    }
}
