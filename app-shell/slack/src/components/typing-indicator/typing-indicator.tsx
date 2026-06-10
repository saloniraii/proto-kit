/**
 * TypingIndicator
 *
 * Shows animated dots to indicate Slackbot is "thinking"
 */

import styles from './typing-indicator.module.css';

const SLACKBOT_AVATAR = 'images/avatar-apps/Slackbot.png';

export function TypingIndicator() {
  return (
    <div className={styles.message}>
      <img src={SLACKBOT_AVATAR} alt="Slackbot" className={styles.avatar} />
      <div className={styles.messageBody}>
        <div className={styles.authorRow}>
          <span className={styles.authorName}>Slackbot</span>
          <span className={styles.appBadge}>APP</span>
        </div>
        <div className={styles.typingDots}>
          <span className={styles.dot}></span>
          <span className={styles.dot}></span>
          <span className={styles.dot}></span>
        </div>
      </div>
    </div>
  );
}
