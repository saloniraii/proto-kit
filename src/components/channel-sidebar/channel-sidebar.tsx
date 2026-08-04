import { memo } from 'react';
import type { ReactNode } from 'react';
import styles from './channel-sidebar.module.css';

interface ChannelSidebarProps {
  children: ReactNode;
  selectedItemId?: string;
}

function ChannelSidebar({ children, selectedItemId }: ChannelSidebarProps) {
  return (
    <div
      className={styles.root}
      data-qa="channel-sidebar"
      data-qa-channel-sidebar-selected-item-id={selectedItemId}
    >
      <div className={styles.list} role="tree" aria-label="Channels">
        {children}
      </div>
    </div>
  );
}

export default memo(ChannelSidebar);
