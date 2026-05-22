import { useEffect, useState } from 'react';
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

// Short hash aliases for deep links (e.g. admin.html#billing).
const hashAliases: Record<string, AdminSubSection> = {
  billing: 'settings-billing',
  permissions: 'settings-permissions',
  customize: 'settings-customize',
  deprecations: 'settings-deprecations',
  about: 'settings-about',
  organizations: 'sf-organizations',
  agentforce: 'sf-agentforce',
  'data-cloud': 'sf-data-cloud',
  mcp: 'sf-mcp',
  subscription: 'sf-subscription',
};

const validSections = new Set<AdminSection>([
  'home',
  'people',
  'profiles',
  'integrations',
  'channels',
  'slack-connect',
  'salesforce',
  'analytics',
  'roles',
  'security',
  'settings',
]);

function parseHash(hash: string): {
  section: AdminSection;
  sub?: AdminSubSection;
} {
  const raw = hash.replace(/^#/, '');
  if (!raw) return { section: 'home' };
  if (raw in hashAliases) {
    const sub = hashAliases[raw];
    return { section: subSectionToSection[sub], sub };
  }
  if (raw in subSectionToSection) {
    const sub = raw as AdminSubSection;
    return { section: subSectionToSection[sub], sub };
  }
  if (validSections.has(raw as AdminSection)) {
    return { section: raw as AdminSection };
  }
  return { section: 'home' };
}

export function Admin() {
  const initial = parseHash(
    typeof window !== 'undefined' ? window.location.hash : '',
  );
  const [activeSection, setActiveSection] = useState<AdminSection>(
    initial.section,
  );
  const [activeSubSection, setActiveSubSection] = useState<
    AdminSubSection | undefined
  >(initial.sub);

  // Keep state in sync with browser back/forward and external #hash changes.
  useEffect(() => {
    function onHashChange() {
      const next = parseHash(window.location.hash);
      setActiveSection(next.section);
      setActiveSubSection(next.sub);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Reflect current section in the URL hash so links are always shareable.
  useEffect(() => {
    const desiredHash = activeSubSection
      ? `#${activeSubSection}`
      : activeSection === 'home'
        ? ''
        : `#${activeSection}`;
    if (window.location.hash !== desiredHash) {
      const url =
        window.location.pathname + window.location.search + desiredHash;
      window.history.replaceState(null, '', url);
    }
  }, [activeSection, activeSubSection]);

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
