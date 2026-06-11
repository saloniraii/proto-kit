import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useSalesAgent } from '../../contexts/SalesAgentContext';
import { useContentEditor } from '../../contexts/ContentEditorContext';
import styles from './WebsitePlatform.module.css';
import type { PrototypeInstanceConfig } from '../../instances/config';
import {
  SECRET_MENU_ITEMS,
  SECRET_MENU_SECTIONS,
  type NotificationUseCaseId,
  resolveUseCaseNotification,
} from '../../data/payload-system';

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
  useCaseId: NotificationUseCaseId;
}

const INITIAL_MESSAGES: WebsiteMessage[] = [
  {
    id: 'msg-1',
    role: 'agent',
    text: "Hi there! I'm Ava, your product advisor. Want help finding the best plan for your team?",
  },
];

function hasHumanKeyword(text: string) {
  return /\bhuman\b/i.test(text);
}

interface WebsitePlatformProps {
  slackVariant?: PrototypeInstanceConfig['slack']['variant'];
}

export function WebsitePlatform({ slackVariant = 'engagement' }: WebsitePlatformProps) {
  const { navigateToSlackChannel } = useSalesAgent();
  const { content } = useContentEditor();
  const [messages, setMessages] = useState<WebsiteMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasChatNotification, setHasChatNotification] = useState(true);
  const [showSecretMenu, setShowSecretMenu] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationContent, setNotificationContent] = useState<DesktopNotificationContent>(() => {
    const resolved = resolveUseCaseNotification('live_handoff', slackVariant, content);
    return {
      appLabel: 'Salesforce Slack',
      timeLabel: 'now',
      title: resolved.title,
      body: resolved.body,
      targetChannelId: resolved.targetChannelId,
      useCaseId: resolved.useCaseId,
    };
  });

  const resolvedNotifications = useMemo<Record<NotificationUseCaseId, DesktopNotificationContent>>(() => {
    const useCaseIds = Object.keys(SECRET_MENU_ITEMS) as NotificationUseCaseId[];
    return useCaseIds.reduce((acc, useCaseId) => {
      const resolved = resolveUseCaseNotification(useCaseId, slackVariant, content);
      acc[useCaseId] = {
        appLabel: 'Salesforce Slack',
        timeLabel: 'now',
        title: resolved.title,
        body: resolved.body,
        targetChannelId: resolved.targetChannelId,
        useCaseId: resolved.useCaseId,
      };
      return acc;
    }, {} as Record<NotificationUseCaseId, DesktopNotificationContent>);
  }, [content, slackVariant]);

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
      setNotificationContent(resolvedNotifications.live_handoff);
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
    navigateToSlackChannel(notificationContent.targetChannelId, notificationContent.useCaseId);
  };

  const pushNotification = (useCaseId: NotificationUseCaseId) => {
    setNotificationContent(resolvedNotifications[useCaseId]);
    setShowNotification(true);
    setShowSecretMenu(false);
  };

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (!isChatOpen && lastMessage?.role === 'agent') {
      setHasChatNotification(true);
    }
  }, [isChatOpen, messages]);

  return (
    <div className={styles.root}>
      <div className={styles.hero}>
        <p className={styles.kicker}>
          Revenue Cloud for modern GTM teams
        </p>
        <h1 className={styles.title}>
          Close enterprise deals faster with one SaaS platform.
        </h1>
        <p className={styles.subtitle}>
          Headless engagement for high-intent buyers. Convert web conversations into qualified pipeline.
        </p>
        <div className={styles.actions}>
          <div className={styles.secretMenuWrap}>
            <button
              type="button"
              className={styles.primaryAction}
              onClick={() => setShowSecretMenu((prev) => !prev)}
            >
              Use Cases
            </button>

            {showSecretMenu && (
              <div className={styles.secretMenu}>
                {SECRET_MENU_SECTIONS.map((section) => (
                  <div className={styles.secretSection} key={section.id}>
                    <div className={styles.secretSectionHeader}>
                      {content(section.titleKey, section.titleFallback)}
                    </div>
                    {section.itemIds.map((useCaseId) => (
                      <button
                        key={useCaseId}
                        type="button"
                        className={styles.secretMenuItem}
                        onClick={() => pushNotification(useCaseId)}
                      >
                        {content(
                          SECRET_MENU_ITEMS[useCaseId].labelKey,
                          SECRET_MENU_ITEMS[useCaseId].labelFallback
                        )}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button type="button" className={styles.secondaryAction}>
            Book demo
          </button>
        </div>
      </div>

      {isChatOpen && (
        <div className={styles.chatWidget}>
          <div className={styles.chatHeader}>
            <div className={styles.chatTitle}>Live Product Chat</div>
            <div className={styles.chatHeaderActions}>
              <div className={styles.chatStatus}>Online</div>
              <button
                type="button"
                className={styles.chatMinimizeButton}
                onClick={() => setIsChatOpen(false)}
                aria-label="Minimize chat"
              >
                −
              </button>
            </div>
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
      )}

      <button
        type="button"
        className={styles.chatLauncher}
        onClick={() => {
          setIsChatOpen(true);
          setHasChatNotification(false);
        }}
        aria-label="Open live product chat"
      >
        <span className={styles.chatLauncherGlyph} aria-hidden="true">✦</span>
        {hasChatNotification && <span className={styles.chatLauncherBadge} aria-hidden="true" />}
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
