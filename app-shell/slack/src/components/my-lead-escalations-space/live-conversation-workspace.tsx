import { memo, useState } from 'react';
import styles from './live-conversation-workspace.module.css';

type LiveConversationConcept = 'dm' | 'huddle' | 'deal-desk';

interface LiveConversationWorkspaceProps {
  onClose: () => void;
}

const CONCEPT_LABELS: Record<LiveConversationConcept, string> = {
  dm: 'Concept 1: Slack DM',
  huddle: 'Concept 2: Huddle',
  'deal-desk': 'Concept 3: Deal Desk',
};

function LiveConversationWorkspace({ onClose }: LiveConversationWorkspaceProps) {
  const [concept, setConcept] = useState<LiveConversationConcept>('dm');

  const rootToneClass =
    concept === 'huddle' ? styles.huddleTone : concept === 'deal-desk' ? styles.dealDeskTone : '';

  return (
    <div className={`${styles.root} ${rootToneClass}`.trim()}>
      <div className={styles.header}>
        <div className={styles.titleWrap}>
          <h2 className={styles.title}>Live Conversation Workspace</h2>
          <p className={styles.subtitle}>Jordan Miller (External Prospect) · Session live now</p>
        </div>
        <button type="button" className={styles.closeButton} onClick={onClose}>
          Back to Escalations
        </button>
      </div>

      <div className={styles.conceptBar}>
        {(Object.keys(CONCEPT_LABELS) as LiveConversationConcept[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`${styles.conceptButton} ${concept === key ? styles.conceptButtonActive : ''}`.trim()}
            onClick={() => setConcept(key)}
          >
            {CONCEPT_LABELS[key]}
          </button>
        ))}
      </div>

      <div className={styles.externalBanner}>
        External communication mode is ON. Messages here are sent to a prospect outside Slack
        (Web chat, SMS, WhatsApp, LinkedIn, or Email relay).
      </div>

      <div className={styles.content}>
        <div className={styles.leftCol}>
          <section className={styles.card}>
            <h3 className={styles.sectionTitle}>Omni-channel Origin</h3>
            <div className={styles.channelChips}>
              <span className={styles.chip}>Web chat (active)</span>
              <span className={styles.chip}>SMS</span>
              <span className={styles.chip}>WhatsApp</span>
              <span className={styles.chip}>LinkedIn</span>
              <span className={styles.chip}>Email</span>
            </div>
          </section>

          <section className={styles.card}>
            <h3 className={styles.sectionTitle}>Conversation</h3>
            <div className={styles.messages}>
              <div className={`${styles.messageRow} ${styles.prospectMessage}`}>
                Jordan: We need pricing alignment for 50 seats and a timeline for implementation.
              </div>
              <div className={`${styles.messageRow} ${styles.sellerMessage}`}>
                You: Got it. I can prepare a nonprofit discount package and timing plan today.
              </div>
              <div className={`${styles.messageRow} ${styles.prospectMessage}`}>
                Jordan: Great. Can you also include onboarding support levels?
              </div>
            </div>
            <div className={styles.composer}>
              <input
                className={styles.composerInput}
                value="Absolutely. I can send a custom proposal and scheduling link now."
                readOnly
              />
              <button type="button" className={styles.sendButton}>Send</button>
            </div>
          </section>
        </div>

        <div className={styles.rightCol}>
          <section className={styles.card}>
            <h3 className={styles.sectionTitle}>AI Agent Summary</h3>
            <p className={styles.smallText}>
              AI qualified this lead after 7 minutes. Intent is high and centered on pricing, implementation timing,
              and confidence in onboarding support.
            </p>
          </section>

          <section className={styles.card}>
            <h3 className={styles.sectionTitle}>Prospect Enriched Data</h3>
            <ul className={styles.miniList}>
              <li>Jordan Miller · VP Revenue Operations · NonProfitCo</li>
              <li>Estimated team size: 50 seats · Target go-live: next quarter</li>
              <li>Engagement score: 92/100 · Last touchpoint: 3 minutes ago</li>
            </ul>
          </section>

          <section className={styles.card}>
            <h3 className={styles.sectionTitle}>Action Tools</h3>
            <div className={styles.toolRow}>
              <button type="button" className={styles.toolButton}>Insert Calendar</button>
              <button type="button" className={`${styles.toolButton} ${styles.toolButtonAlt}`.trim()}>
                Send Custom Proposal
              </button>
            </div>
          </section>

          <section className={styles.card}>
            <h3 className={styles.sectionTitle}>Slackbot Assist</h3>
            <p className={styles.smallText}>
              Recommended next step: confirm budget guardrails, then send a proposal with nonprofit pricing and
              implementation milestones.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default memo(LiveConversationWorkspace);
