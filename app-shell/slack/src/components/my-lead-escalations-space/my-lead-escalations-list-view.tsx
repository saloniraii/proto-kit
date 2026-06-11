import { memo } from 'react';
import { SvgIcon } from '../../lib/slack-kit/svg-icon/svg-icon';
import styles from './my-lead-escalations-list-view.module.css';

interface EscalationRow {
  lead: string;
  escalation: string;
  date: string;
  status: string;
  channel: string;
  owner: string;
  ownerAvatar: string;
}

interface EscalationGroup {
  id: string;
  title: string;
  count: number;
  tone: 'pink' | 'blue';
  rows: EscalationRow[];
}

const ESCALATION_GROUPS: EscalationGroup[] = [
  {
    id: 'approve',
    title: 'Approve Messages',
    count: 1,
    tone: 'pink',
    rows: [
      {
        lead: 'Jordan Miller',
        escalation: 'Requests Human',
        date: '3 days ago',
        status: 'Needs Follow Up',
        channel: 'SMS',
        owner: 'Cate Beaumont',
        ownerAvatar: 'images/avatar-photo/0.png',
      },
    ],
  },
  {
    id: 'transfer',
    title: 'Need Transfer',
    count: 1,
    tone: 'pink',
    rows: [
      {
        lead: 'Jordan Miller',
        escalation: 'Requests Human',
        date: '3 days ago',
        status: 'Needs Follow Up',
        channel: 'SMS',
        owner: 'Cate Beaumont',
        ownerAvatar: 'images/avatar-photo/0.png',
      },
    ],
  },
  {
    id: 'meeting',
    title: 'Has a Meeting Booked',
    count: 2,
    tone: 'blue',
    rows: [
      {
        lead: 'Charles P.',
        escalation: 'Requests Human',
        date: '2 days ago',
        status: 'Booked for 04/12',
        channel: 'Email',
        owner: 'Jordan Cohen',
        ownerAvatar: 'images/avatar-photo/1.png',
      },
      {
        lead: 'Sue',
        escalation: 'Buying Intent',
        date: '3 days ago',
        status: 'Booked for 04/18',
        channel: 'Phone',
        owner: 'Cate Beaumont',
        ownerAvatar: 'images/avatar-photo/0.png',
      },
    ],
  },
];

function MyLeadEscalationsListView() {
  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <h2 className={styles.title}>Agent Leads</h2>
        <p className={styles.subtitle}>
          A list of all leads transferred to you in the last 30 days from the Buyer Engagement Agent.
          {' '}
          <button type="button" className={styles.linkButton}>See how it works</button>
        </p>
      </div>

      <div className={styles.toolbar}>
        <button type="button" className={styles.filterButton}>
          <SvgIcon name="folder" size="16" />
          All Items
          <SvgIcon name="caret-down" size="16" />
        </button>
        <button type="button" className={styles.iconButton} aria-label="Search">
          <SvgIcon name="search" size="16" />
        </button>
        <button type="button" className={styles.iconButton} aria-label="Filter">
          <SvgIcon name="filters" size="16" />
        </button>
        <button type="button" className={styles.groupButton}>
          Group by: Status
          <SvgIcon name="caret-down" size="16" />
        </button>
        <button type="button" className={styles.resetButton}>Reset</button>
      </div>

      <div className={styles.groups}>
        {ESCALATION_GROUPS.map((group) => (
          <section
            key={group.id}
            className={`${styles.groupCard} ${group.tone === 'pink' ? styles.groupCardPink : styles.groupCardBlue}`}
          >
            <div className={styles.groupHeader}>
              <SvgIcon
                name={group.tone === 'pink' ? 'caret-down-filled' : 'caret-down-filled'}
                size="16"
              />
              <div className={styles.groupTitle}>{group.title}</div>
              <div className={styles.groupCount}>{group.count} items</div>
            </div>

            <div className={`${styles.tableHeader} ${group.tone === 'pink' ? styles.tableHeaderPink : styles.tableHeaderBlue}`}>
              <span>Lead</span>
              <span>Escalation</span>
              <span>Date</span>
              <span>Status</span>
              <span>Channel</span>
              <span>Lead Owner</span>
            </div>

            {group.rows.map((row, idx) => (
              <div
                key={`${group.id}-${idx}`}
                className={`${styles.row} ${group.tone === 'pink' ? styles.rowPink : styles.rowBlue}`}
              >
                <span className={styles.leadLink}>{row.lead}</span>
                <span className={styles.escalationLink}>{row.escalation}</span>
                <span className={styles.datePill}>
                  <SvgIcon name="history" size="16" />
                  {row.date}
                </span>
                <span className={`${styles.statusPill} ${group.tone === 'pink' ? styles.statusPillPink : styles.statusPillBlue}`}>
                  {row.status}
                </span>
                <span>{row.channel}</span>
                <span className={styles.ownerChip}>
                  <img src={row.ownerAvatar} alt="" className={styles.ownerAvatar} />
                  {row.owner}
                </span>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

export default memo(MyLeadEscalationsListView);
