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

interface App {
  id: string;
  name: string;
  icon?: string;
  isActive?: boolean;
  isBold?: boolean;
}

interface SalesforceItem {
  id: string;
  name: string;
  icon: 'sf-lead' | 'sf-account' | 'sf-opportunity' | 'lock';
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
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
  apps?: App[];
  salesforceItems?: SalesforceItem[];
  onAppClick?: (appId: string) => void;
  onSalesforceClick?: (itemId: string) => void;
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
  apps = [],
  salesforceItems = [],
  onAppClick,
  onSalesforceClick,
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
            apps={apps}
            salesforceItems={salesforceItems}
            onAppClick={onAppClick}
            onSalesforceClick={onSalesforceClick}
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
