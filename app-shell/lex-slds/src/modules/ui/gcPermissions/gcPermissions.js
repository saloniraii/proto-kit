import { LightningElement, api } from 'lwc';

/**
 * Permissions sub-page. Built = list of permission sets granted to the
 * Cyberdyne Agent User. Zero = empty state prompting the admin to grant
 * baseline permission sets.
 */

const PERMISSIONS = [
    { id: 'ps1', name: 'Agentforce Standard User',    description: 'Grant baseline access to Agentforce features.', granted: true },
    { id: 'ps2', name: 'Buyer Engagement',            description: 'Read/write on Engagement objects.',              granted: true },
    { id: 'ps3', name: 'Lead Nurturing',              description: 'Automated cadence triggers on Leads.',            granted: true },
    { id: 'ps4', name: 'Knowledge Center Contributor', description: 'Publish and edit knowledge sources.',            granted: false },
    { id: 'ps5', name: 'Voice Channel Admin',         description: 'Configure inbound and outbound voice.',           granted: false },
];

export default class GcPermissions extends LightningElement {
    @api state = 'built';

    get isZero() { return this.state === 'zero'; }
    get isBuilt() { return this.state === 'built'; }

    get rows() {
        return PERMISSIONS.map((p) => ({
            ...p,
            grantedLabel: p.granted ? 'Granted' : 'Not Granted',
            grantedVariant: p.granted ? 'active' : 'inactive',
            actionLabel: p.granted ? 'Revoke' : 'Grant',
            actionVariant: p.granted ? 'destructive-text' : 'brand',
        }));
    }
}
