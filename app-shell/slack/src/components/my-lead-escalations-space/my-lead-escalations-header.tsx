import { memo } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';

const MY_LEAD_ESCALATIONS_TABS = [
  { id: 'messages', label: 'Messages', icon: 'message', iconFilled: 'message-filled' },
  { id: 'how-it-works', label: 'How it Works', icon: 'canvas-content', iconFilled: 'canvas-content-filled' },
  { id: 'escalations', label: 'Escalations', icon: 'sf-lead', iconFilled: 'sf-lead-filled' },
  { id: 'monitoring', label: 'Monitoring', icon: 'notifications', iconFilled: 'notifications-filled' },
] as const;

interface MyLeadEscalationsHeaderProps {
  channelName: string;
  icon?: IconName;
  avatarSrc?: string;
  memberCount?: number;
  hideBorder?: boolean;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
}

function MyLeadEscalationsHeader({
  channelName,
  icon,
  avatarSrc,
  memberCount = 12,
  hideBorder = false,
  activeTab,
  onTabChange,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
}: MyLeadEscalationsHeaderProps) {
  return (
    <ViewHeader
      channelName={channelName}
      icon={icon}
      avatarSrc={avatarSrc}
      memberCount={memberCount}
      hideBorder={hideBorder}
      onMembersClick={onMembersClick}
      onHuddleClick={onHuddleClick}
      onSearchClick={onSearchClick}
    >
      <ChannelTabBar
        tabs={[...MY_LEAD_ESCALATIONS_TABS]}
        activeTab={activeTab}
        onTabChange={onTabChange}
      />
    </ViewHeader>
  );
}

export default memo(MyLeadEscalationsHeader);
