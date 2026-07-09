import { useEffect, useState } from 'react';
import './styles/tokens.css';
import { AdminLayout } from './components/admin/AdminLayout';
import {
  type AdminSection,
  type AdminSubSection,
} from './components/admin/AdminSidebar';
import { AdminHome } from './components/admin/AdminHome';
import { BillingPage } from './components/admin/BillingPage';
import { OrganizationsPage } from './components/admin/OrganizationsPage';
import { OrganizationDetailPage } from './components/admin/OrganizationDetailPage';
import { PricingPage } from './components/admin/PricingPage';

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
  detailId?: string;
} {
  const raw = hash.replace(/^#/, '');
  if (!raw) return { section: 'home' };

  // Handle detail routes like `organizations/acmeinc`.
  const [head, ...rest] = raw.split('/');
  const detailId = rest.length ? rest.join('/') : undefined;

  if (head in hashAliases) {
    const sub = hashAliases[head];
    return { section: subSectionToSection[sub], sub, detailId };
  }
  if (head in subSectionToSection) {
    const sub = head as AdminSubSection;
    return { section: subSectionToSection[sub], sub, detailId };
  }
  if (validSections.has(head as AdminSection)) {
    return { section: head as AdminSection, detailId };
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
  const [detailId, setDetailId] = useState<string | undefined>(initial.detailId);

  // Keep state in sync with browser back/forward and external #hash changes.
  useEffect(() => {
    function onHashChange() {
      const next = parseHash(window.location.hash);
      setActiveSection(next.section);
      setActiveSubSection(next.sub);
      setDetailId(next.detailId);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Reflect current section in the URL hash so links are always shareable.
  useEffect(() => {
    const base = activeSubSection
      ? activeSubSection
      : activeSection === 'home'
        ? ''
        : activeSection;
    const desiredHash = base
      ? detailId
        ? `#${base}/${detailId}`
        : `#${base}`
      : '';
    if (window.location.hash !== desiredHash) {
      const url =
        window.location.pathname + window.location.search + desiredHash;
      window.history.replaceState(null, '', url);
    }
  }, [activeSection, activeSubSection, detailId]);

  const workspaceName = 'Acme Inc';
  const workspaceIcon = 'images/workspaces/workspace-04.png';
  const userAvatar = 'images/avatar-photo/Carmen Vega.png';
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
    setDetailId(undefined);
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
          setDetailId(undefined);
        }}
        onSubSectionClick={(id) => {
          setActiveSection(subSectionToSection[id]);
          setActiveSubSection(id);
          setDetailId(undefined);
        }}
      >
        {activeSection === 'home' && (
          <AdminHome workspaceName={workspaceName} onTileClick={handleTileClick} />
        )}

        {activeSubSection === 'settings-billing' && <BillingPage />}

        {activeSubSection === 'sf-subscription' && (
          <PricingPage
            onPurchase={(planId, users) => {
              const params = new URLSearchParams({
                plan: planId,
                users: String(users),
                org: 'acmeinc',
              });
              window.location.href = `./checkout.html?${params.toString()}`;
            }}
          />
        )}

        {activeSubSection === 'sf-organizations' &&
          (() => {
            const [orgId, subRoute] = (detailId ?? '').split('/');
            if (orgId && subRoute === 'pricing') {
              return (
                <PricingPage
                  orgId={orgId}
                  onBack={() => setDetailId(orgId)}
                  onPurchase={(planId, users) => {
                    const params = new URLSearchParams({
                      plan: planId,
                      users: String(users),
                      org: orgId,
                    });
                    window.location.href = `./checkout.html?${params.toString()}`;
                  }}
                />
              );
            }
            if (orgId) {
              return (
                <OrganizationDetailPage
                  orgId={orgId}
                  onBack={() => setDetailId(undefined)}
                  onUpgrade={(id) => setDetailId(`${id}/pricing`)}
                />
              );
            }
            return (
              <OrganizationsPage
                onEditOrganization={(id) => setDetailId(id)}
                onUpgrade={(id) => setDetailId(`${id}/pricing`)}
              />
            );
          })()}

        {activeSection !== 'home' &&
          activeSubSection !== 'settings-billing' &&
          activeSubSection !== 'sf-subscription' &&
          activeSubSection !== 'sf-organizations' && (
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
