/**
 * PlatformHeader
 *
 * Global header that persists across all views, allowing users to switch
 * between Slack, ChatGPT, and LinkedIn platforms without losing state.
 */

import { useSalesAgent } from '../../contexts/SalesAgentContext';
import { useContentEditor } from '../../contexts/ContentEditorContext';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { useEffect, useState } from 'react';
import styles from './platform-header.module.css';
import type { Platform } from '../../types/sales-agent';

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
}

export function PlatformHeader({
  appName = 'Headless Engagement Agent Experience',
  availablePlatforms = PLATFORM_LABELS.map((platform) => platform.id),
}: PlatformHeaderProps) {
  const { currentPlatform, switchPlatform } = useSalesAgent();
  const { isEditMode, isSaving, beginEditing, cancelEditing, saveEditing, downloadEdits } = useContentEditor();
  const [toast, setToast] = useState<string | null>(null);
  const visiblePlatforms = PLATFORM_LABELS.filter((platform) =>
    availablePlatforms.includes(platform.id)
  );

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
      {toast && <div className={styles.toast}>{toast}</div>}
    </div>
  );
}
