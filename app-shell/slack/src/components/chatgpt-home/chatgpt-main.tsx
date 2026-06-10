import { QUICK_ACTIONS } from './mock-data';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './chatgpt-home.module.css';

const QUICK_ACTION_ICONS = ['image', 'edit', 'globe'] as const;

export function ChatGPTMain() {
  return (
    <main className={styles.main}>
      <header className={styles.mainHeader}>
        <div className={styles.mainHeaderLeft}>
          <button type="button" className={styles.modelButton}>
            ChatGPT
            <span className={styles.chevron}>▾</span>
          </button>
        </div>
        <button type="button" className={styles.headerGhostButton} aria-label="Open history">
          <SvgIcon name="history" size="16" />
        </button>
      </header>

      <section className={styles.hero}>
        <h1 className={styles.heroTitle}>What&apos;s on your mind today?</h1>

        <div className={styles.promptShell}>
          <button type="button" className={styles.promptPlus} aria-label="Add attachment">
            <SvgIcon name="plus" size="16" />
          </button>
          <input
            className={styles.promptInput}
            placeholder="Ask anything"
            aria-label="Ask anything"
            readOnly
          />
          <button type="button" className={styles.promptMic} aria-label="Voice input">
            <SvgIcon name="microphone" size="16" />
          </button>
          <button type="button" className={styles.promptOrb} aria-label="Submit prompt">
            <SvgIcon name="slack-ai-filled" size="15" />
          </button>
        </div>

        <div className={styles.quickActions} aria-label="Quick actions">
          {QUICK_ACTIONS.map((action, index) => (
            <button key={action} type="button" className={styles.quickAction}>
              <SvgIcon name={QUICK_ACTION_ICONS[index]} size="14" />
              {action}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
