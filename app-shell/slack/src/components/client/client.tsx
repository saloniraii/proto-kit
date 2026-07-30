import { useState, useEffect, useCallback, useRef } from 'react';
import type { ReactNode, PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { TopNav } from '@slack/components/top-nav/top-nav';
import TabRail from '@slack/components/tab-rail/tab-rail';
import ClientSidebarView from '@slack/components/client/client-sidebar-view';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './client.module.css';

interface App {
  id: string;
  name: string;
  icon?: IconName;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface SalesforceItem {
  id: string;
  name: string;
  icon: 'sf-lead' | 'sf-account' | 'sf-opportunity';
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface ChannelItem {
  id: string;
  name: string;
  isActive?: boolean;
  isBold?: boolean;
  isMuted?: boolean;
  badge?: number;
}

interface DmItem {
  id: string;
  name: string;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
  avatarSrc?: string;
}

// Slackbot/split-view resize bounds. Min keeps the panel usable, max prevents
// it from eating the main pane. Tweak here if design changes.
const SPLIT_MIN_WIDTH = 320;
const SPLIT_MAX_WIDTH = 720;
const SPLIT_DEFAULT_WIDTH = 380;
const SPLIT_STORAGE_KEY = 'slackcrm:splitViewWidth';

const clampSplitWidth = (value: number): number =>
  Math.min(SPLIT_MAX_WIDTH, Math.max(SPLIT_MIN_WIDTH, value));

const readStoredSplitWidth = (): number => {
  if (typeof window === 'undefined') return SPLIT_DEFAULT_WIDTH;
  const raw = window.localStorage.getItem(SPLIT_STORAGE_KEY);
  const parsed = raw === null ? NaN : Number(raw);
  return Number.isFinite(parsed) ? clampSplitWidth(parsed) : SPLIT_DEFAULT_WIDTH;
};

interface ClientProps {
  workspaceName?: string;
  workspaceIcon?: string;
  workspaceBadge?: number;
  userAvatar?: string;
  userStatus?: 'online' | 'away' | 'dnd' | 'offline';
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  activePage?: string;
  onPageClick?: (page: string) => void;
  channels?: ChannelItem[];
  directMessages?: DmItem[];
  apps?: App[];
  salesforceItems?: SalesforceItem[];
  onChannelClick?: (channelId: string) => void;
  onDmClick?: (dmId: string) => void;
  onAppClick?: (appId: string) => void;
  onSalesforceClick?: (itemId: string) => void;
  splitView?: ReactNode;
  isSplitViewOpen?: boolean;
  onSlackbotAiClick?: () => void;
  children?: ReactNode;
}

export function Client({
  workspaceName = 'Acme Inc',
  workspaceIcon = 'images/workspaces/workspace-04.png',
  workspaceBadge = 0,
  userAvatar = 'images/avatar-photo/Carmen Vega.png',
  userStatus = 'online',
  activeTab = 'home',
  onTabChange,
  activePage = '',
  onPageClick,
  channels = [],
  directMessages = [],
  apps = [],
  salesforceItems = [],
  onChannelClick,
  onDmClick,
  onAppClick,
  onSalesforceClick,
  splitView,
  isSplitViewOpen = false,
  onSlackbotAiClick,
  children,
}: ClientProps) {
  const [isWindowBlurred, setIsWindowBlurred] = useState(false);

  useEffect(() => {
    const onBlur = () => setIsWindowBlurred(true);
    const onFocus = () => setIsWindowBlurred(false);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const [splitViewWidth, setSplitViewWidth] = useState<number>(readStoredSplitWidth);
  // Latest width drives state during drag; ref avoids stale-closure issues
  // inside the pointermove handler.
  const splitViewWidthRef = useRef(splitViewWidth);
  splitViewWidthRef.current = splitViewWidth;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SPLIT_STORAGE_KEY, String(splitViewWidth));
  }, [splitViewWidth]);

  const handleSplitResizeStart = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    // Only react to primary button / primary touch.
    if (e.button !== 0) return;
    e.preventDefault();

    const handle = e.currentTarget;
    const startX = e.clientX;
    const startWidth = splitViewWidthRef.current;

    // Pointer capture: keep getting events even if the cursor leaves the gutter.
    handle.setPointerCapture(e.pointerId);

    // Lock cursor + selection globally so the drag feels native.
    const prevCursor = document.body.style.cursor;
    const prevUserSelect = document.body.style.userSelect;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMove = (ev: PointerEvent) => {
      // Dragging LEFT (clientX decreases) widens the right-anchored panel.
      const delta = startX - ev.clientX;
      setSplitViewWidth(clampSplitWidth(startWidth + delta));
    };

    const onEnd = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevUserSelect;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  }, []);

  const handleSplitResizeKey = useCallback((e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 50 : 10;
    if (e.key === 'ArrowLeft') {
      // Drag-left = widen panel → ArrowLeft widens.
      e.preventDefault();
      setSplitViewWidth((w) => clampSplitWidth(w + step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitViewWidth((w) => clampSplitWidth(w - step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplitViewWidth(SPLIT_DEFAULT_WIDTH);
    }
  }, []);

  const isSplitVisible = isSplitViewOpen && Boolean(splitView);

  return (
    <div className={`${styles.root}${isWindowBlurred ? ' p-window--blurred' : ''}`} data-qa="workspace-layout">
      <TopNav teamName={workspaceName} onSlackbotAiClick={onSlackbotAiClick} isSlackbotAiActive={isSplitViewOpen} />

      <div className={styles.body}>
        <TabRail
          workspaceIcon={workspaceIcon}
          workspaceName={workspaceName}
          workspaceBadge={workspaceBadge}
          activeTab={activeTab}
          onTabChange={onTabChange}
          userAvatar={userAvatar}
          userStatus={userStatus}
        />

        <ClientSidebarView
          workspaceName={workspaceName}
          activePage={activePage}
          onPageClick={onPageClick}
          channels={channels}
          directMessages={directMessages}
          apps={apps}
          salesforceItems={salesforceItems}
          onChannelClick={onChannelClick}
          onDmClick={onDmClick}
          onAppClick={onAppClick}
          onSalesforceClick={onSalesforceClick}
        />

        <div className={styles.mainContent}>
          {children}
        </div>

        {isSplitVisible && (
          <>
            <div
              className={styles.splitViewHandle}
              role="separator"
              aria-orientation="vertical"
              aria-valuenow={splitViewWidth}
              aria-valuemin={SPLIT_MIN_WIDTH}
              aria-valuemax={SPLIT_MAX_WIDTH}
              aria-label="Resize Slackbot panel (drag, or arrow keys to nudge, Home to reset)"
              tabIndex={0}
              onPointerDown={handleSplitResizeStart}
              onKeyDown={handleSplitResizeKey}
            />
            <div className={styles.splitView} style={{ width: `${splitViewWidth}px` }}>
              {splitView}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
