import { useState } from 'react';
import { ChatGPTMain } from './chatgpt-main';
import { ChatGPTSidebar } from './chatgpt-sidebar';
import styles from './chatgpt-home.module.css';

export function ChatGPTHome() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className={`${styles.root} ${isSidebarCollapsed ? styles.rootCollapsed : ''}`}>
      <ChatGPTSidebar
        isCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
      />
      <ChatGPTMain />
    </div>
  );
}
