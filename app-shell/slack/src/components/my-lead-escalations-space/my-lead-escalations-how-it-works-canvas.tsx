import { memo } from 'react';
import { SvgIcon } from '../../lib/slack-kit/svg-icon/svg-icon';
import styles from './my-lead-escalations-how-it-works-canvas.module.css';

function MyLeadEscalationsHowItWorksCanvas() {
  return (
    <div className={styles.root}>
      <div className={styles.canvasCard}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.canvasBadge}>
              <SvgIcon name="canvas-content-filled" size="14" />
              Canvas
            </span>
            <h2 className={styles.title}>How Escalations Work</h2>
          </div>
          <span className={styles.updatedText}>Seller onboarding guide</span>
        </div>

        <p className={styles.intro}>
          Use this channel to quickly triage web-chat escalations and keep hot opportunities moving.
        </p>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>1) Understand the escalation signal</h3>
          <ul className={styles.bullets}>
            <li>Escalations appear when buyer intent is high (for example: asks for a human or pricing exception).</li>
            <li>The payload summarizes lead, topic, sentiment, and key transcript moments.</li>
            <li>Use the thread for detailed context and follow-up actions.</li>
          </ul>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>2) Choose the right action</h3>
          <div className={styles.actionGrid}>
            <div className={styles.actionCard}>
              <div className={styles.actionTitle}>Claim</div>
              <p className={styles.actionCopy}>You take ownership now and continue in Salesforce.</p>
            </div>
            <div className={styles.actionCard}>
              <div className={styles.actionTitle}>Pass</div>
              <p className={styles.actionCopy}>Route to another seller or queue with better coverage.</p>
            </div>
            <div className={styles.actionCard}>
              <div className={styles.actionTitle}>Let timer expire</div>
              <p className={styles.actionCopy}>If unclaimed, escalation is marked lead canceled and optionally breakglass-broadcasted.</p>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>3) Complete the seller handoff</h3>
          <ul className={styles.bullets}>
            <li>Open the lead work item card to verify owner, status, and source.</li>
            <li>Use thread summary to capture why the escalation happened.</li>
            <li>Reply in-thread with next step and ETA so your team sees progress.</li>
          </ul>
        </div>

        <div className={styles.tipRow}>
          <SvgIcon name="ai-summary-filled" size="16" />
          <span>Tip: Mention a teammate with @name to collaborate directly from this channel.</span>
        </div>
      </div>
    </div>
  );
}

export default memo(MyLeadEscalationsHowItWorksCanvas);
