/**
 * WorkspaceLayout Template
 *
 * Main layout structure for Slack workspace
 * Combines TopBar, NavBar, and main content area
 */

import type { ReactNode } from 'react';
import { TopBar } from '../organisms/TopBar';
import { NavBar } from '../organisms/NavBar';
import { Sidebar } from '../organisms/Sidebar';

interface Channel {
  id: string;
  name: string;
  isPrivate?: boolean;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface DirectMessage {
  id: string;
  name: string;
  avatar?: string;
  status?: 'online' | 'away' | 'dnd' | 'offline';
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface MultiPersonDM {
  id: string;
  names: string;
  participantCount: number;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface App {
  id: string;
  name: string;
  icon?: string;
  isActive?: boolean;
  isBold?: boolean;
}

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
  starredChannels?: Channel[];
  channels?: Channel[];
  directMessages?: DirectMessage[];
  multiPersonDMs?: MultiPersonDM[];
  apps?: App[];
  onChannelClick?: (channelId: string) => void;
  onDMClick?: (dmId: string) => void;
  onAppClick?: (appId: string) => void;
  children?: ReactNode;
}

export function WorkspaceLayout({
  workspaceName = 'Acme Inc',
  workspaceIcon = '/pages/a-rice/slackcrm-hg/images/workspaces/workspace-04.png',
  workspaceBadge = 0,
  userAvatar = '/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png',
  userStatus = 'online',
  userCustomStatus,
  activeTab = 'home',
  onTabChange,
  activePage = '',
  onPageClick,
  starredChannels = [],
  channels = [],
  directMessages = [],
  multiPersonDMs = [],
  apps = [],
  onChannelClick,
  onDMClick,
  onAppClick,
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
        {/* Left NavBar */}
        <NavBar
          workspaceIcon={workspaceIcon}
          workspaceBadge={workspaceBadge}
          userAvatar={userAvatar}
          userStatus={userStatus}
          userCustomStatus={userCustomStatus}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />

        {/* Sidebar (only show on home tab) */}
        {activeTab === 'home' && (
          <Sidebar
            workspaceName={workspaceName}
            activePage={activePage}
            onPageClick={onPageClick}
            starredChannels={starredChannels}
            channels={channels}
            directMessages={directMessages}
            multiPersonDMs={multiPersonDMs}
            apps={apps}
            onChannelClick={onChannelClick}
            onDMClick={onDMClick}
            onAppClick={onAppClick}
          />
        )}

        {/* Main content area */}
        <div
          className="workspace-main"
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
