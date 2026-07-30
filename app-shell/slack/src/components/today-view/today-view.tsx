import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './today-view.module.css';

const MEETINGS = [
  {
    id: '1',
    title: 'Pipeline Review',
    time: '9:00 – 9:30 AM',
    attendees: 4,
    isLive: true,
  },
  {
    id: '2',
    title: 'Weekly Sales Standup',
    time: '10:00 – 10:15 AM',
    attendees: 8,
    isLive: false,
  },
  {
    id: '3',
    title: '1:1 with Sarah Chen',
    time: '11:30 AM – 12:00 PM',
    attendees: 2,
    isLive: false,
  },
  {
    id: '4',
    title: 'Product Roadmap Sync',
    time: '2:00 – 2:45 PM',
    attendees: 6,
    isLive: false,
  },
];

const ACTION_ITEMS = [
  {
    id: '1',
    title: 'Review Q3 pipeline forecast',
    channel: '#sales',
    age: '2h ago',
  },
  {
    id: '2',
    title: 'Follow up on Acme deal pricing',
    channel: 'Alex Kim',
    age: '4h ago',
  },
  {
    id: '3',
    title: 'Approve PTO request from Marcus',
    channel: '#managers',
    age: '1d ago',
  },
];

const UNREADS = [
  {
    id: '1',
    title: 'New lead assigned: TechCorp Inc',
    channel: '#sf-leads',
    summary: 'Salesforce automation assigned a new lead based on your territory rules',
  },
  {
    id: '2',
    title: 'Deal update: Globex closing tomorrow',
    channel: '#deals-won',
    summary: 'Priya shared the final contract details for the Globex opportunity',
  },
  {
    id: '3',
    title: 'Product launch timeline shifted',
    channel: '#product-feedback',
    summary: 'Engineering pushed the v2.1 release to next Thursday due to QA findings',
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning, Carmen';
  if (hour < 17) return 'Good afternoon, Carmen';
  return 'Good evening, Carmen';
}

function getDateString(): string {
  return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function TodayView() {
  return (
    <div className={styles.root}>
      {/* View header */}
      <div className={styles.header}>
        <h1 className={styles.headerTitle}>Today</h1>
        <span className={styles.headerDate}>{getDateString()}</span>
        <div className={styles.headerControls}>
          <button className={styles.headerButton} aria-label="Refresh">
            <SvgIcon name="refresh" size="16" />
          </button>
          <button className={styles.headerButton} aria-label="Settings">
            <SvgIcon name="settings" size="16" />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className={styles.scrollArea}>
        <div className={styles.contentHeader}>
          <h2 className={styles.greeting}>{getGreeting()} 👋</h2>
        </div>

        <div className={styles.columns}>
          {/* Primary column */}
          <div className={styles.columnPrimary}>
            {/* Unreads card */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitle}>
                  <div className={styles.cardIcon}>
                    <SvgIcon name="message" size="20" />
                  </div>
                  <h3 className={styles.cardTitleText}>Latest unreads</h3>
                </div>
              </div>
              <div className={styles.cardBody}>
                {UNREADS.map((item) => (
                  <div key={item.id} className={styles.cardItem}>
                    <div className={styles.cardItemIcon}>
                      <SvgIcon name="channel" size="16" />
                    </div>
                    <div className={styles.cardItemContent}>
                      <p className={styles.cardItemTitle}>{item.title}</p>
                      <p className={styles.cardItemDescription}>{item.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action items card */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitle}>
                  <div className={styles.cardIcon}>
                    <SvgIcon name="bookmark" size="20" />
                  </div>
                  <h3 className={styles.cardTitleText}>Action items</h3>
                </div>
              </div>
              <div className={styles.cardBody}>
                {ACTION_ITEMS.map((item) => (
                  <div key={item.id} className={styles.cardItem}>
                    <div className={styles.cardItemIcon}>
                      <SvgIcon name="checkbox" size="16" />
                    </div>
                    <div className={styles.cardItemContent}>
                      <p className={styles.cardItemTitle}>{item.title}</p>
                      <p className={styles.cardItemDescription}>{item.channel}</p>
                    </div>
                    <span className={styles.cardItemTime}>{item.age}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Secondary column */}
          <div className={styles.columnSecondary}>
            {/* Agenda card */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitle}>
                  <div className={styles.cardIcon}>
                    <SvgIcon name="calendar" size="20" />
                  </div>
                  <h3 className={styles.cardTitleText}>Agenda</h3>
                </div>
              </div>
              <div className={styles.cardBody}>
                <p className={styles.sectionLabel}>Now</p>
                {MEETINGS.filter((m) => m.isLive).map((meeting) => (
                  <div key={meeting.id} className={styles.cardItem}>
                    <div className={styles.meetingTime}>
                      <div className={`${styles.meetingDot} ${styles.meetingDotLive}`} />
                    </div>
                    <div className={styles.cardItemContent}>
                      <p className={styles.cardItemTitle}>{meeting.title}</p>
                      <p className={styles.cardItemDescription}>
                        {meeting.time} · {meeting.attendees} attendees
                      </p>
                    </div>
                  </div>
                ))}

                <div className={styles.cardDivider} />
                <p className={styles.sectionLabel}>Coming up</p>
                {MEETINGS.filter((m) => !m.isLive).map((meeting) => (
                  <div key={meeting.id} className={styles.cardItem}>
                    <div className={styles.meetingTime}>
                      <div className={`${styles.meetingDot} ${styles.meetingDotUpcoming}`} />
                    </div>
                    <div className={styles.cardItemContent}>
                      <p className={styles.cardItemTitle}>{meeting.title}</p>
                      <p className={styles.cardItemDescription}>
                        {meeting.time} · {meeting.attendees} attendees
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
