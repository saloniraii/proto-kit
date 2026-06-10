import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { TEAMS_MESSAGES } from './mock-data';
import styles from './teams-home.module.css';

export function TeamsChatStage() {
  return (
    <main className={styles.stage}>
      <div className={styles.stageHeader}>
        <div className={styles.stageTitleRow}>
          <span className={styles.stageTeamBadge}>NW</span>
          <h1 className={styles.stageTitle}>NW Sales Team</h1>
          <button type="button" className={`${styles.stageTab} ${styles.stageTabActive}`}>Chat</button>
          <button type="button" className={styles.stageTab}>Opportunity View</button>
          <button type="button" className={styles.stageTab}>Agentforce</button>
          <button type="button" className={styles.stagePlus} aria-label="Add tab">
            <SvgIcon name="plus" size="12" />
          </button>
        </div>
        <div className={styles.stageHeaderActions}>
          <button type="button" className={styles.stageHeaderIcon}><SvgIcon name="search" size="16" /></button>
          <button type="button" className={styles.stageHeaderIcon}><SvgIcon name="ellipsis-horizontal-filled" size="16" /></button>
        </div>
      </div>

      <div className={styles.todayDivider}>Today</div>

      <section className={styles.timeline}>
        {TEAMS_MESSAGES.map((message) => (
          <article
            key={message.id}
            className={`${styles.message} ${message.mine ? styles.messageMine : ''}`}
          >
            <div className={`${styles.messageAvatar} ${
              message.avatarTone === 'amber' ? styles.messageAvatarAmber :
              message.avatarTone === 'pink' ? styles.messageAvatarPink : styles.messageAvatarLavender
            }`}>
              {message.avatar}
            </div>
            <div className={styles.messageContent}>
              <div className={styles.messageMeta}>
                <span className={styles.messageAuthor}>{message.author}</span>
                <span className={styles.messageTime}>{message.time}</span>
              </div>
              <p className={styles.messageBody}>{message.body}</p>
            </div>
          </article>
        ))}
      </section>

      <footer className={styles.composer}>
        <div className={styles.composerInput}>Message NW Sales Team</div>
        <button type="button" className={styles.composerIcon} aria-label="Attach">
          <SvgIcon name="attachment" size="16" />
        </button>
        <button type="button" className={styles.composerIcon} aria-label="Format">
          <SvgIcon name="emoji" size="16" />
        </button>
        <button type="button" className={styles.composerIcon} aria-label="Loop">
          <SvgIcon name="paper-plane" size="16" />
        </button>
        <button type="button" className={styles.composerIcon} aria-label="More">
          <SvgIcon name="plus" size="16" />
        </button>
        <button type="button" className={styles.composerSend} aria-label="Send"><SvgIcon name="send-filled" size="14" /></button>
      </footer>
    </main>
  );
}
