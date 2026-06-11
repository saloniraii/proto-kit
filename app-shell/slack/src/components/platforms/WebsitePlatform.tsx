import { FormEvent, useMemo, useState } from 'react';
import { useSalesAgent } from '../../contexts/SalesAgentContext';
import styles from './WebsitePlatform.module.css';
import type { PrototypeInstanceConfig } from '../../instances/config';

interface WebsiteMessage {
  id: string;
  role: 'agent' | 'visitor';
  text: string;
}

interface DesktopNotificationContent {
  appLabel: string;
  timeLabel: string;
  title: string;
  body: string;
  targetChannelId: string;
}

const INITIAL_MESSAGES: WebsiteMessage[] = [
  {
    id: 'msg-1',
    role: 'agent',
    text: "Hi there! I'm Ava, your product advisor. Want help finding the best plan for your team?",
  },
];

const LIVE_NOTIFICATION: DesktopNotificationContent = {
  appLabel: 'Salesforce Slack',
  timeLabel: 'now',
  title: 'Lead escalated to human handoff',
  body: 'Jordan Miller requested a human quote. Open my-lead-escalations.',
  targetChannelId: 'sf-lead-escalations',
};

const ASYNC_BATCH_NOTIFICATION: DesktopNotificationContent = {
  appLabel: 'Salesforce Slack',
  timeLabel: 'now',
  title: 'Async notification batch ready',
  body: 'There are 6 new campaign replies escalated for seller review.',
  targetChannelId: 'sf-lead-escalations',
};

const BROADCAST_ESCALATION_NOTIFICATION: DesktopNotificationContent = {
  appLabel: 'Salesforce Slack',
  timeLabel: 'now',
  title: 'Broadcast escalation triggered',
  body: 'An escalation was broadcast to the wider seller pool for immediate coverage.',
  targetChannelId: 'sf-lead-escalations',
};

const NEARING_SLA_NOTIFICATION: DesktopNotificationContent = {
  appLabel: 'Salesforce Slack',
  timeLabel: 'now',
  title: 'Escalation nearing SLA breach',
  body: 'A high-priority escalation is approaching SLA and needs seller action now.',
  targetChannelId: 'sf-lead-escalations',
};

const MEETING_BOOKED_NOTIFICATION: DesktopNotificationContent = {
  appLabel: 'Salesforce Slack',
  timeLabel: 'now',
  title: 'New meeting booked',
  body: 'A qualified buyer booked a meeting from your latest campaign.',
  targetChannelId: 'app-salesforce',
};

const HOT_QUALIFIED_LEAD_NOTIFICATION: DesktopNotificationContent = {
  appLabel: 'Salesforce Slack',
  timeLabel: 'now',
  title: 'Hot qualified lead',
  body: 'A high-intent lead crossed qualification threshold and needs seller follow-up.',
  targetChannelId: 'app-salesforce',
};

const CALL_CADENCE_STEP_NOTIFICATION: DesktopNotificationContent = {
  appLabel: 'Salesforce Slack',
  timeLabel: 'now',
  title: 'Call cadence step due',
  body: 'Hunter Agent is ready for the next call step — review and approve the outreach.',
  targetChannelId: 'app-salesforce',
};

function hasHumanKeyword(text: string) {
  return /\bhuman\b/i.test(text);
}

interface WebsitePlatformProps {
  slackVariant?: PrototypeInstanceConfig['slack']['variant'];
}

export function WebsitePlatform({ slackVariant = 'engagement' }: WebsitePlatformProps) {
  const { navigateToSlackChannel } = useSalesAgent();
  const [messages, setMessages] = useState<WebsiteMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');
  const [showSecretMenu, setShowSecretMenu] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationContent, setNotificationContent] = useState<DesktopNotificationContent>(LIVE_NOTIFICATION);

  const subtitle = useMemo(
    () => 'Headless engagement for high-intent buyers. Convert web conversations into qualified pipeline.',
    []
  );
  const hunterNotification = useMemo<DesktopNotificationContent>(() => ({
    appLabel: 'Salesforce Slack',
    timeLabel: 'now',
    title: 'Hunter Agent: new customer reply',
    body: 'A target account replied and is requesting next-step details.',
    targetChannelId: slackVariant === 'july-september' ? 'app-salesforce' : 'sf-lead-feed',
  }), [slackVariant]);

  const sendMessage = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    const outgoing: WebsiteMessage = {
      id: `msg-${Date.now()}`,
      role: 'visitor',
      text: trimmed,
    };
    setMessages((prev) => [...prev, outgoing]);
    setDraft('');

    if (hasHumanKeyword(trimmed)) {
      setNotificationContent(LIVE_NOTIFICATION);
      setShowNotification(true);
      return;
    }

    const reply: WebsiteMessage = {
      id: `msg-${Date.now()}-reply`,
      role: 'agent',
      text: "Great question. I can share pricing and implementation details, or connect you with sales.",
    };
    setTimeout(() => setMessages((prev) => [...prev, reply]), 320);
  };

  const handleNotificationClick = () => {
    setShowNotification(false);
    navigateToSlackChannel(notificationContent.targetChannelId);
  };

  const pushNotification = (payload: DesktopNotificationContent) => {
    setNotificationContent(payload);
    setShowNotification(true);
    setShowSecretMenu(false);
  };

  return (
    <div className={styles.root}>
      <div className={styles.hero}>
        <p className={styles.kicker}>Revenue Cloud for modern GTM teams</p>
        <h1 className={styles.title}>Close enterprise deals faster with one SaaS platform.</h1>
        <p className={styles.subtitle}>{subtitle}</p>
        <div className={styles.actions}>
          <div className={styles.secretMenuWrap}>
            <button
              type="button"
              className={styles.primaryAction}
              onClick={() => setShowSecretMenu((prev) => !prev)}
            >
              Start free trial
            </button>

            {showSecretMenu && (
              <div className={styles.secretMenu}>
                <div className={styles.secretSection}>
                  <div className={styles.secretSectionHeader}>Buyer Engagement Agent</div>
                  <button
                    type="button"
                    className={styles.secretMenuItem}
                    onClick={() => pushNotification(LIVE_NOTIFICATION)}
                  >
                    Live notification
                  </button>
                  <button
                    type="button"
                    className={styles.secretMenuItem}
                    onClick={() => pushNotification(ASYNC_BATCH_NOTIFICATION)}
                  >
                    Async notification batch
                  </button>
                  <button
                    type="button"
                    className={styles.secretMenuItem}
                    onClick={() => pushNotification(BROADCAST_ESCALATION_NOTIFICATION)}
                  >
                    Broadcast Escalation
                  </button>
                  <button
                    type="button"
                    className={styles.secretMenuItem}
                    onClick={() => pushNotification(NEARING_SLA_NOTIFICATION)}
                  >
                    Nearing SLA
                  </button>
                  <button
                    type="button"
                    className={styles.secretMenuItem}
                    onClick={() => pushNotification(MEETING_BOOKED_NOTIFICATION)}
                  >
                    Meeting Booked
                  </button>
                  <button
                    type="button"
                    className={styles.secretMenuItem}
                    onClick={() => pushNotification(HOT_QUALIFIED_LEAD_NOTIFICATION)}
                  >
                    Hot Qualified Lead
                  </button>
                </div>

                <div className={styles.secretSection}>
                  <div className={styles.secretSectionHeader}>Hunter Agent</div>
                  <button
                    type="button"
                    className={styles.secretMenuItem}
                    onClick={() => pushNotification(hunterNotification)}
                  >
                    New customer reply
                  </button>
                  <button
                    type="button"
                    className={styles.secretMenuItem}
                    onClick={() => pushNotification(CALL_CADENCE_STEP_NOTIFICATION)}
                  >
                    Call Cadence Step
                  </button>
                </div>
              </div>
            )}
          </div>
          <button type="button" className={styles.secondaryAction}>Book demo</button>
        </div>
      </div>

      <div className={styles.chatWidget}>
        <div className={styles.chatHeader}>
          <div className={styles.chatTitle}>Live Product Chat</div>
          <div className={styles.chatStatus}>Online</div>
        </div>

        <div className={styles.chatMessages}>
          {messages.map((message) => (
            <div
              key={message.id}
              className={`${styles.chatBubble} ${message.role === 'visitor' ? styles.chatBubbleVisitor : styles.chatBubbleAgent}`}
            >
              {message.text}
            </div>
          ))}
        </div>

        <form className={styles.chatComposer} onSubmit={sendMessage}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder='Ask about pricing, onboarding, or type "human"...'
            className={styles.chatInput}
          />
          <button type="submit" className={styles.sendButton}>Send</button>
        </form>
      </div>

      <button type="button" className={styles.promptBubble}>
        Need help choosing a plan?
      </button>

      <button
        type="button"
        className={`${styles.desktopNotification} ${showNotification ? styles.desktopNotificationVisible : ''}`}
        onClick={handleNotificationClick}
        aria-hidden={!showNotification}
        tabIndex={showNotification ? 0 : -1}
      >
        <img
          src="images/avatar-apps/Slack.png"
          alt=""
          className={styles.notificationIcon}
        />
        <div className={styles.notificationBody}>
          <div className={styles.notificationTopRow}>
            <div className={styles.notificationApp}>{notificationContent.appLabel}</div>
            <div className={styles.notificationTime}>{notificationContent.timeLabel}</div>
          </div>
          <div className={styles.notificationTitle}>{notificationContent.title}</div>
          <div className={styles.notificationText}>{notificationContent.body}</div>
        </div>
      </button>
    </div>
  );
}
