/**
 * PlatformHeader
 *
 * Global header that persists across all views, allowing users to switch
 * between Slack, ChatGPT, and LinkedIn platforms without losing state.
 */

import { useSalesAgent } from '../../contexts/SalesAgentContext';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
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
  const visiblePlatforms = PLATFORM_LABELS.filter((platform) =>
    availablePlatforms.includes(platform.id)
  );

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
    </div>
  );
}
