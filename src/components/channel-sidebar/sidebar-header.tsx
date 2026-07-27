import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { IconButton } from '@lib/slack-kit/icon-button/icon-button';
import styles from './sidebar-header.module.css';

interface SidebarHeaderProps {
  workspaceName: string;
  onSettingsClick?: () => void;
  onComposeClick?: () => void;
}

function SidebarHeader({
  workspaceName,
  onSettingsClick,
  onComposeClick,
}: SidebarHeaderProps) {
  return (
    <div className={styles.root} data-qa="ia4_sidebar_header">
      <div className={styles.title}>
        <button className={styles.menuTrigger} aria-label={workspaceName}>
          <span className={styles.teamName}>{workspaceName}</span>
          <SvgIcon name="caret-down" size="16" />
        </button>
      </div>
      <div className={styles.controls}>
        <IconButton
          icon="settings"
          aria-label="Manage my sidebar"
          onClick={onSettingsClick}
          className={styles.controlButton}
          data-qa="sweeper_button"
        />
        <IconButton
          icon="compose"
          aria-label="New message"
          onClick={onComposeClick}
          className={styles.controlButton}
          data-qa="composer_button"
        />
      </div>
    </div>
  );
}

export default memo(SidebarHeader);
