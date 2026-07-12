/**
 * AdminLayout
 *
 * Template for the admin web-app surface. Sidebar carries the workspace
 * identity, navigation, and user account menu — there is no top bar.
 */

import type { ReactNode } from 'react';
import {
  AdminSidebar,
  type AdminSection,
  type AdminSubSection,
} from './AdminSidebar';

interface AdminLayoutProps {
  workspaceName: string;
  workspaceIcon: string;
  userAvatar: string;
  userName: string;
  activeSection: AdminSection;
  activeSubSection?: AdminSubSection;
  onSectionClick: (id: AdminSection) => void;
  onSubSectionClick?: (id: AdminSubSection) => void;
  children: ReactNode;
}

export function AdminLayout({
  workspaceName,
  workspaceIcon,
  userAvatar,
  userName,
  activeSection,
  activeSubSection,
  onSectionClick,
  onSubSectionClick,
  children,
}: AdminLayoutProps) {
  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        backgroundColor: 'var(--base-secondary)',
      }}
    >
      <AdminSidebar
        workspaceName={workspaceName}
        workspaceIcon={workspaceIcon}
        userAvatar={userAvatar}
        userName={userName}
        activeSection={activeSection}
        activeSubSection={activeSubSection}
        onSectionClick={onSectionClick}
        onSubSectionClick={onSubSectionClick}
      />
      <main
        style={{
          flex: 1,
          minWidth: 0,
          overflow: 'auto',
          backgroundColor: 'var(--base-secondary)',
        }}
      >
        {children}
      </main>
    </div>
  );
}
