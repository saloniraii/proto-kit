import { LightningElement, api } from 'lwc';

/**
 * Agents sub-page. Built = populated agents table. Zero = "No agents yet"
 * empty state that fires a `buildagent` event so the parent can flip into
 * the wizard flow.
 */

const AGENTS = [
    { id: 'a1', name: 'EMEA Agent',     type: 'Lead Nurturing',   status: 'Inactive', statusVariant: 'inactive', userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Joe Smith' },
    { id: 'a2', name: 'AMER Agent',     type: 'Lead Nurturing',   status: 'Active',   statusVariant: 'active',   userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Joe Smith' },
    { id: 'a3', name: 'EMEA Agent-Web', type: 'Lead Generation',  status: 'Active',   statusVariant: 'active',   userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Joe Smith' },
    { id: 'a4', name: 'Sales Agent',    type: 'Lead Nurturing',   status: 'Inactive', statusVariant: 'inactive', userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Bon Jovi' },
    { id: 'a5', name: 'Sales Agent',    type: 'Lead Nurturing',   status: 'Inactive', statusVariant: 'inactive', userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Joe Smith' },
    { id: 'a6', name: 'ASPAC Agent',    type: 'Lead Nurturing',   status: 'Inactive', statusVariant: 'inactive', userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Bon Jovi' },
    { id: 'a7', name: 'NA Agent',       type: 'Lead Nurturing',   status: 'Draft',    statusVariant: 'draft',    userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Joe Smith' },
    { id: 'a8', name: 'Healthcare',     type: 'Lead Nurturing',   status: 'Inactive', statusVariant: 'inactive', userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Bon Jovi' },
    { id: 'a9', name: 'LATMA',          type: 'Lead Nurturing',   status: 'Inactive', statusVariant: 'inactive', userRecord: 'Cyberdyne Systems Agent User', lastModified: 'May 13, 2025', createdBy: 'Bon Jovi' },
];

export default class GcAgents extends LightningElement {
    @api state = 'built';
    query = '';

    get isZero() { return this.state === 'zero'; }
    get isBuilt() { return this.state === 'built'; }

    get filteredAgents() {
        const q = this.query.trim().toLowerCase();
        if (!q) return AGENTS;
        return AGENTS.filter((a) =>
            a.name.toLowerCase().includes(q)
            || a.type.toLowerCase().includes(q)
            || a.createdBy.toLowerCase().includes(q)
        );
    }

    handleSearchChange(event) {
        this.query = event.detail?.value ?? '';
    }

    handleBuildAgent() {
        this.dispatchEvent(new CustomEvent('buildagent'));
    }
}
