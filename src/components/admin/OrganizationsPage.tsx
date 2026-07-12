/**
 * OrganizationsPage
 *
 * Admin › Salesforce › Organizations. Lists the Salesforce orgs connected to
 * the workspace with a per-row action menu. Selecting "Edit organization"
 * from the row menu is the entry point into the org detail → upgrade flow.
 */

import { useEffect, useRef, useState } from 'react';
import { Icon } from '../atoms/Icon';
import styles from './OrganizationsPage.module.css';

type OrgStatus = 'Connected' | 'Disconnected' | 'Pending';
type OrgEdition = 'Salesforce Free' | 'Salesforce Pro' | 'Salesforce Enterprise';

interface Organization {
  id: string;
  name: string;
  status: OrgStatus;
  url: string;
  urlDisplay: string;
  edition: OrgEdition;
  upgradable: boolean;
}

const organizations: Organization[] = [
  {
    id: 'acmeinc',
    name: 'acmeinc',
    status: 'Connected',
    url: 'https://acmein.salesforce.com/energy',
    urlDisplay: 'acmein.salesforce.com/ener...',
    edition: 'Salesforce Free',
    upgradable: true,
  },
];

interface OrganizationsPageProps {
  onEditOrganization?: (id: string) => void;
  onUpgrade?: (id: string) => void;
}

export function OrganizationsPage({
  onEditOrganization,
  onUpgrade,
}: OrganizationsPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Salesforce organizations</h1>
        <p className={styles.subtitle}>
          Manage and monitor Salesforce orgs connected to Slack
        </p>
      </div>

      <div className={styles.tableWrap}>
        <div className={styles.table} role="table">
          <ColumnHeader label="Salesforce org" first />
          <ColumnHeader label="Status" />
          <ColumnHeader label="URL" />
          <ColumnHeader label="Edition" />

          {organizations.map((org) => (
            <OrganizationRow
              key={org.id}
              org={org}
              onEditOrganization={onEditOrganization}
              onUpgrade={onUpgrade}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ColumnHeader({ label, first }: { label: string; first?: boolean }) {
  return (
    <div
      role="columnheader"
      className={`${styles.headerCell} ${first ? styles.headerCellFirst : ''}`}
    >
      <span>{label}</span>
      <span className={styles.sortIcon} aria-hidden="true">
        <Icon name="caret-up-down" size={13} />
      </span>
    </div>
  );
}

function OrganizationRow({
  org,
  onEditOrganization,
  onUpgrade,
}: {
  org: Organization;
  onEditOrganization?: (id: string) => void;
  onUpgrade?: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [menuOpen]);

  return (
    <>
      <div role="cell" className={`${styles.cell} ${styles.cellName}`}>
        <span className={styles.orgName}>{org.name}</span>
        <div className={styles.menuWrap} ref={menuRef}>
          <button
            type="button"
            className={styles.moreButton}
            aria-label={`Actions for ${org.name}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <Icon name="ellipsis-horizontal-filled" size={20} />
          </button>
          {menuOpen && (
            <div role="menu" className={styles.menu}>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => {
                  setMenuOpen(false);
                  onEditOrganization?.(org.id);
                }}
              >
                Edit organization
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => setMenuOpen(false)}
              >
                View in Salesforce
              </button>
              <button
                type="button"
                role="menuitem"
                className={`${styles.menuItem} ${styles.menuItemDanger}`}
                onClick={() => setMenuOpen(false)}
              >
                Disconnect
              </button>
            </div>
          )}
        </div>
      </div>

      <div role="cell" className={`${styles.cell} ${styles.cellStatus}`}>
        {org.status}
      </div>

      <div role="cell" className={`${styles.cell} ${styles.cellUrl}`}>
        <a
          className={styles.link}
          href={org.url}
          target="_blank"
          rel="noreferrer"
          title={org.url}
        >
          {org.urlDisplay}
        </a>
      </div>

      <div role="cell" className={`${styles.cell} ${styles.cellEdition}`}>
        <span>{org.edition}</span>
        {org.upgradable && (
          <>
            <span>&nbsp;(</span>
            <button
              type="button"
              className={styles.upgradeLink}
              onClick={() => onUpgrade?.(org.id)}
            >
              Upgrade
            </button>
            <span>)</span>
          </>
        )}
      </div>
    </>
  );
}
