/**
 * OrganizationDetailPage
 *
 * Admin › Salesforce › Organizations › [org]. Header carries the breadcrumb
 * back to the list, org name, URL, and a "Manage" menu; below sits a tab
 * strip (Connection & Authentication / Users / Channel Default Preferences
 * / Settings). Only the Settings tab has real content — Edition (with the
 * Upgrade CTA), Slackbot toggles, and Record unfurl settings.
 */

import { useState } from 'react';
import { Icon } from '../atoms/Icon';
import styles from './OrganizationDetailPage.module.css';

type OrgDetailTab =
  | 'connection'
  | 'users'
  | 'channels'
  | 'settings';

const tabs: { id: OrgDetailTab; label: string }[] = [
  { id: 'connection', label: 'Connection & Authentication' },
  { id: 'users', label: 'Users' },
  { id: 'channels', label: 'Channel Default Preferences' },
  { id: 'settings', label: 'Settings' },
];

interface OrganizationDetailPageProps {
  orgId: string;
  orgName?: string;
  orgUrl?: string;
  onBack?: () => void;
  onUpgrade?: (orgId: string) => void;
}

export function OrganizationDetailPage({
  orgId,
  orgName = 'acmeinc',
  orgUrl = 'acmein.salesforce.com/eneryisthefuture',
  onBack,
  onUpgrade,
}: OrganizationDetailPageProps) {
  const [activeTab, setActiveTab] = useState<OrgDetailTab>('settings');
  const [dataAccess, setDataAccess] = useState(true);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <button type="button" className={styles.breadcrumb} onClick={onBack}>
            <span>Salesforce organizations</span>
            <Icon name="caret-right" size={12} />
          </button>
          <h1 className={styles.orgTitle}>{orgName}</h1>
          <a
            className={styles.orgUrl}
            href={`https://${orgUrl}`}
            target="_blank"
            rel="noreferrer"
          >
            {orgUrl}
          </a>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.buttonSecondary}>
            Manage
            <Icon name="caret-down" size={16} />
          </button>
        </div>
      </header>

      <nav className={styles.tabBar} role="tablist" aria-label="Organization tabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className={styles.body}>
        {activeTab === 'settings' && (
          <>
            <section className={styles.section}>
              <div className={styles.sectionHeader}>Salesforce Edition</div>
              <div className={styles.card}>
                <div className={styles.editionRow}>
                  <div className={styles.editionLead}>
                    <span className={styles.editionIcon} aria-hidden="true">
                      <Icon name="sf-cloud" size={22} />
                    </span>
                    <span className={styles.editionLabel}>Salesforce Free</span>
                  </div>
                  <div className={styles.editionBody}>
                    Salesforce free edition comes with your Slack Free edition.
                    It powers all you CRM so that Slackbot can give you insights
                    and drive action across your team.
                  </div>
                  <div className={styles.cardControls}>
                    <button
                      type="button"
                      className={styles.buttonSecondary}
                      onClick={() => onUpgrade?.(orgId)}
                    >
                      Upgrade
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.card}>
                <div className={styles.cardTitleRow}>Slackbot</div>
                <div className={styles.cardRow}>
                  <div className={styles.cardLabel}>
                    Allow Slackbot to access data from this organization
                  </div>
                  <div className={styles.cardValue}>
                    <div className={styles.cardValueTitle}>
                      {dataAccess ? 'Enabled' : 'Disabled'}
                    </div>
                    <div className={styles.cardValueBody}>
                      When enabled, Slackbot can access and use data from this
                      Salesforce organization when generating AI responses.
                    </div>
                  </div>
                  <div className={styles.cardControls}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={dataAccess}
                      aria-label="Allow Slackbot to access data from this organization"
                      className={`${styles.switch} ${dataAccess ? styles.switchOn : ''}`}
                      onClick={() => setDataAccess((v) => !v)}
                    />
                  </div>
                </div>
                <div className={styles.cardRow}>
                  <div className={styles.cardLabel}>
                    Allow Slackbot to create and update records
                  </div>
                  <div className={styles.cardValue}>
                    <div className={styles.cardValueTitle}>Enabled</div>
                    <div className={styles.cardValueBody}>
                      When enabled, Slackbot can create new records and update
                      existing records in this Salesforce organization. Requires
                      data access to be enabled.
                    </div>
                  </div>
                  <div className={styles.cardControls}>
                    <button type="button" className={styles.buttonSecondary}>
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.card}>
                <div className={styles.cardTitleRow}>Record unfurl settings</div>
                <div className={styles.cardRow}>
                  <div className={styles.cardLabel}>
                    Details to show in channel message unfurls
                  </div>
                  <div className={styles.cardValue}>
                    <div className={styles.cardValueTitle}>
                      Show record details
                    </div>
                    <div className={styles.cardValueBody}>
                      Record name, object, and fields are shown
                    </div>
                  </div>
                  <div className={styles.cardControls}>
                    <button type="button" className={styles.buttonSecondary}>
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab !== 'settings' && (
          <div className={styles.sectionHeader}>
            {tabs.find((t) => t.id === activeTab)?.label} — coming soon.
          </div>
        )}
      </div>
    </div>
  );
}
