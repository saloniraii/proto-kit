/**
 * PlatformHeader
 *
 * Global header that persists across all views, allowing users to switch
 * between Slack, ChatGPT, and LinkedIn platforms without losing state.
 */

import { useSalesAgent } from '../../contexts/SalesAgentContext';
import { useContentEditor } from '../../contexts/ContentEditorContext';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { useEffect, useMemo, useState } from 'react';
import styles from './platform-header.module.css';
import type { Platform } from '../../types/sales-agent';
import {
  SECRET_MENU_ITEMS,
  SECRET_MENU_SECTIONS,
  resolveUseCaseNotification,
  type NotificationUseCaseId,
  type SlackVariant,
} from '../../data/payload-system';
import type { PrototypeInstanceId } from '../../instances/config';

const PLATFORM_LABELS: { id: Platform; label: string }[] = [
  { id: 'website', label: 'Website' },
  { id: 'slack', label: 'Slack' },
  { id: 'chatgpt', label: 'ChatGPT' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'teams', label: 'Teams' },
];

interface PlatformHeaderProps {
  appName?: string;
  availablePlatforms?: Platform[];
  instanceId?: PrototypeInstanceId;
  slackVariant?: SlackVariant;
}

export function PlatformHeader({
  appName = 'Headless Engagement Agent Experience',
  availablePlatforms = PLATFORM_LABELS.map((platform) => platform.id),
  instanceId = 'engagement',
  slackVariant = 'engagement',
}: PlatformHeaderProps) {
  const { currentPlatform, switchPlatform, navigateToSlackChannel } = useSalesAgent();
  const { isEditMode, isSaving, beginEditing, cancelEditing, saveEditing, downloadEdits, content } = useContentEditor();
  const [toast, setToast] = useState<string | null>(null);
  const [showUseCaseMenu, setShowUseCaseMenu] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationContent, setNotificationContent] = useState(() => {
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
  const visiblePlatforms = PLATFORM_LABELS.filter((platform) =>
    availablePlatforms.includes(platform.id)
  );
  const isHeaderUseCaseEnabled =
    (instanceId === 'engagement' || instanceId === 'july-september') && currentPlatform === 'slack';
  const resolvedNotifications = useMemo<Record<NotificationUseCaseId, typeof notificationContent>>(() => {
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
    }, {} as Record<NotificationUseCaseId, typeof notificationContent>);
  }, [content, slackVariant]);

  const pushNotification = (useCaseId: NotificationUseCaseId) => {
    setNotificationContent(resolvedNotifications[useCaseId]);
    setShowNotification(true);
    setShowUseCaseMenu(false);
  };

  const handleNotificationClick = () => {
    setShowNotification(false);
    navigateToSlackChannel(notificationContent.targetChannelId, notificationContent.useCaseId);
    if (currentPlatform !== 'slack') {
      switchPlatform('slack');
    }
  };

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 1700);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  return (
    <div className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <span className={styles.brandText}>{appName}</span>
        </div>

        <div className={styles.tabs}>
          {visiblePlatforms.map(platform => (
            <button
              key={platform.id}
              className={`${styles.tab} ${currentPlatform === platform.id ? styles.tabActive : ''}`}
              onClick={() => switchPlatform(platform.id)}
            >
              <span className={styles.tabLabel}>{platform.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.spacer}></div>
        {isHeaderUseCaseEnabled && (
          <div className={styles.headerUseCaseWrap}>
            <button
              type="button"
              className={styles.headerUseCaseButton}
              onClick={() => setShowUseCaseMenu((prev) => !prev)}
            >
              Use Cases
            </button>
            {showUseCaseMenu && (
              <div className={styles.headerUseCaseMenu}>
                {SECRET_MENU_SECTIONS.map((section) => (
                  <div className={styles.headerUseCaseSection} key={section.id}>
                    <div className={styles.headerUseCaseSectionHeader}>
                      {content(section.titleKey, section.titleFallback)}
                    </div>
                    {section.itemIds.map((useCaseId) => (
                      <button
                        key={useCaseId}
                        type="button"
                        className={styles.headerUseCaseMenuItem}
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
        )}
        {!isEditMode && (
          <div className={styles.editorIconGroup}>
            <button
              type="button"
              className={styles.editorButton}
              onClick={beginEditing}
              title="Enable content editing"
              aria-label="Enable content editing"
            >
              <SvgIcon name="edit" size="16" />
            </button>
            <button
              type="button"
              className={styles.editorDownloadButton}
              onClick={() => {
                downloadEdits();
                setToast('Edits downloaded');
              }}
              title="Download saved edits"
              aria-label="Download saved edits"
            >
              <SvgIcon name="download" size="16" />
            </button>
          </div>
        )}
        {isEditMode && (
          <>
            <button
              type="button"
              className={styles.editorCancelButton}
              onClick={cancelEditing}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.editorSaveButton}
              onClick={async () => {
                await saveEditing();
                setToast('Content saved');
              }}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Content'}
            </button>
            <button
              type="button"
              className={styles.editorDownloadButton}
              onClick={() => {
                downloadEdits();
                setToast('Edits downloaded');
              }}
              disabled={isSaving}
              title="Download saved edits"
              aria-label="Download saved edits"
            >
              <SvgIcon name="download" size="16" />
            </button>
          </>
        )}
        <button
          type="button"
          className={styles.launcherButton}
          onClick={() => {
            const launcherUrl = `${window.location.origin}${window.location.pathname}`;
            window.location.assign(launcherUrl);
          }}
        >
          <SvgIcon name="arrow-left" size="16" />
          Launcher
        </button>
      </div>
      <button
        type="button"
        className={`${styles.headerDesktopNotification} ${showNotification ? styles.headerDesktopNotificationVisible : ''}`}
        onClick={handleNotificationClick}
        aria-hidden={!showNotification}
        tabIndex={showNotification ? 0 : -1}
      >
        <img
          src="images/avatar-apps/Slack.png"
          alt=""
          className={styles.headerNotificationIcon}
        />
        <div className={styles.headerNotificationBody}>
          <div className={styles.headerNotificationTopRow}>
            <div className={styles.headerNotificationApp}>{notificationContent.appLabel}</div>
            <div className={styles.headerNotificationTime}>{notificationContent.timeLabel}</div>
          </div>
          <div className={styles.headerNotificationTitle}>{notificationContent.title}</div>
          <div className={styles.headerNotificationText}>{notificationContent.body}</div>
        </div>
      </button>
      {toast && <div className={styles.toast}>{toast}</div>}
    </div>
  );
}
