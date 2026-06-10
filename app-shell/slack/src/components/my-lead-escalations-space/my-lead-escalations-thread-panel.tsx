import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './my-lead-escalations-thread-panel.module.css';

type ThreadScenario = 'passed' | 'claimed' | 'expired';

interface MyLeadEscalationsThreadPanelProps {
  scenario: ThreadScenario;
  onClose: () => void;
  onMentionClick?: (username: string) => void;
}

const THREAD_HEADER_COPY: Record<ThreadScenario, string> = {
  passed: 'Escalation was passed to another owner',
  claimed: 'Escalation was claimed by Tanya',
  expired: 'Escalation expired before claim',
};

export const MyLeadEscalationsThreadPanel = memo(function MyLeadEscalationsThreadPanel({
  scenario,
  onClose,
  onMentionClick,
}: MyLeadEscalationsThreadPanelProps) {
  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <span className={styles.headerTitle}>Thread</span>
        <button
          type="button"
          onClick={onClose}
          className={styles.closeButton}
          aria-label="Close thread panel"
        >
          <SvgIcon name="close" size="18" />
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.messageRow}>
          <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
          <div>
            <div className={styles.metaRow}>
              <span className={styles.senderName}>Salesforce</span>
              <span className={styles.senderTag}>APP</span>
            </div>
            <div className={styles.messageTitle}>{THREAD_HEADER_COPY[scenario]}</div>
            <div className={styles.messageCopy}>
              Escalation was not claimed within SLA. Check the thread for updates.
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.actionButton}>Open Session</button>
          <button type="button" className={styles.actionButton}>Ask Slackbot</button>
        </div>

        <div className={styles.statusLine}>
          <strong>Status:</strong> {scenario === 'expired' ? 'Expired' : scenario === 'claimed' ? 'Claimed' : 'Passed'} | Some content ai generated
        </div>

        <div className={styles.threadSection}>
          <div className={styles.threadReplyHeader}>1 reply</div>
          <div className={styles.messageRow}>
            <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
            <div>
              <div className={styles.metaRow}>
                <span className={styles.senderName}>Salesforce</span>
                <span className={styles.senderTag}>APP</span>
              </div>
              <div className={styles.threadSummaryTitle}>Thread summary</div>
              <ul className={styles.threadList}>
                <li>
                  Lead:{' '}
                  <button
                    type="button"
                    onClick={() => onMentionClick?.('Jordan Miller')}
                    className={styles.linkButton}
                  >
                    Jordan Miller
                  </button>
                </li>
                <li>Topic: Live webchat escalation</li>
                <li>Signal: Explicitly asked for a "human quote."</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
