/**
 * WorkspaceLayout Template
 *
 * Main layout structure for Slack workspace
 * Combines TopBar, NavBar, and main content area
 */

import type { ReactNode } from 'react';
import { TopBar } from '../organisms/TopBar';
import { Sidebar } from '../organisms/Sidebar';

interface WorkspaceLayoutProps {
  workspaceName?: string;
  workspaceIcon?: string;
  workspaceBadge?: number;
  userAvatar?: string;
  userStatus?: 'online' | 'away' | 'dnd' | 'offline';
  userCustomStatus?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  activePage?: string;
  onPageClick?: (page: string) => void;
  showToday?: boolean;
  showChannels?: boolean;
  children?: ReactNode;
}

export function WorkspaceLayout({
  workspaceName = 'Acme Inc',
  activeTab = 'home',
  activePage = '',
  onPageClick,
  showToday = false,
  showChannels = false,
  children,
}: WorkspaceLayoutProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        backgroundColor: 'var(--base-primary)',
      }}
    >
      {/* Top Bar */}
      <TopBar workspaceName={workspaceName} />

      {/* Main content area with NavBar + content */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          backgroundColor: 'var(--color-aubergine-80)',
        }}
      >

        {/* Sidebar (only show on home tab) */}
        {activeTab === 'home' && (
          <Sidebar
            workspaceName={workspaceName}
            activePage={activePage}
            onPageClick={onPageClick}
            showToday={showToday}
            showChannels={showChannels}
          />
        )}

        {/* Main content area */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            overflow: 'hidden',
            backgroundColor: 'var(--base-primary)',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
