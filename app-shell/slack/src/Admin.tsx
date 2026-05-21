import { useState } from 'react';
import './styles/tokens.css';
import { AdminLayout } from './components/admin/AdminLayout';
import {
  type AdminSection,
  type AdminSubSection,
} from './components/admin/AdminSidebar';
import { AdminHome } from './components/admin/AdminHome';
import { BillingPage } from './components/admin/BillingPage';

const subSectionToSection: Record<AdminSubSection, AdminSection> = {
  'sf-organizations': 'salesforce',
  'sf-agentforce': 'salesforce',
  'sf-data-cloud': 'salesforce',
  'sf-mcp': 'salesforce',
  'sf-subscription': 'salesforce',
  'settings-permissions': 'settings',
  'settings-customize': 'settings',
  'settings-billing': 'settings',
  'settings-deprecations': 'settings',
  'settings-about': 'settings',
};

export function Admin() {
  const [activeSection, setActiveSection] = useState<AdminSection>('home');
  const [activeSubSection, setActiveSubSection] = useState<
    AdminSubSection | undefined
  >(undefined);

  const workspaceName = 'Acme Inc';
  const workspaceIcon = '/pages/a-rice/slackcrm-hg/images/workspaces/workspace-04.png';
  const userAvatar = '/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png';
  const userName = 'Carmen Vega';

  function handleTileClick(id: string) {
    if (id in subSectionToSection) {
      const sub = id as AdminSubSection;
      setActiveSection(subSectionToSection[sub]);
      setActiveSubSection(sub);
    } else {
      setActiveSection(id as AdminSection);
      setActiveSubSection(undefined);
    }
  }

  return (
    <div
      style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-base)',
        color: 'var(--content-primary)',
      }}
    >
      <AdminLayout
        workspaceName={workspaceName}
        workspaceIcon={workspaceIcon}
        userAvatar={userAvatar}
        userName={userName}
        activeSection={activeSection}
        activeSubSection={activeSubSection}
        onSectionClick={(id) => {
          setActiveSection(id);
          setActiveSubSection(undefined);
        }}
        onSubSectionClick={(id) => {
          setActiveSection(subSectionToSection[id]);
          setActiveSubSection(id);
        }}
      >
        {activeSection === 'home' && (
          <AdminHome workspaceName={workspaceName} onTileClick={handleTileClick} />
        )}

        {activeSubSection === 'settings-billing' && <BillingPage />}

        {activeSection !== 'home' && activeSubSection !== 'settings-billing' && (
          <div style={{ padding: '32px 40px' }}>
            <h1
              style={{
                margin: 0,
                fontSize: 'var(--text-headline)',
                lineHeight: 'var(--leading-headline)',
                fontWeight: 'var(--weight-black)',
                color: 'var(--content-primary)',
              }}
            >
              {sectionLabel(activeSection, activeSubSection)}
            </h1>
            <p
              style={{
                marginTop: '12px',
                fontSize: 'var(--text-base)',
                color: 'var(--content-secondary)',
              }}
            >
              This page hasn't been built yet. The IA scaffolding is in place
              — pick this section to flesh out next.
            </p>
          </div>
        )}
      </AdminLayout>
    </div>
  );
}

function sectionLabel(section: AdminSection, sub?: AdminSubSection): string {
  if (sub) {
    const map: Record<AdminSubSection, string> = {
      'sf-organizations': 'Salesforce organizations',
      'sf-agentforce': 'Agentforce',
      'sf-data-cloud': 'Data Cloud',
      'sf-mcp': 'Salesforce MCP Servers',
      'sf-subscription': 'Manage Salesforce subscription',
      'settings-permissions': 'Settings & permissions',
      'settings-customize': 'Customize',
      'settings-billing': 'Billing',
      'settings-deprecations': 'Deprecations',
      'settings-about': 'About this workspace',
    };
    return map[sub];
  }
  const map: Record<AdminSection, string> = {
    home: 'Home',
    people: 'People',
    profiles: 'Profiles',
    integrations: 'Integrations',
    channels: 'Channels',
    'slack-connect': 'Slack Connect',
    salesforce: 'Salesforce',
    analytics: 'Analytics',
    roles: 'Roles & permissions',
    security: 'Security',
    settings: 'Settings',
  };
  return map[section];
}
