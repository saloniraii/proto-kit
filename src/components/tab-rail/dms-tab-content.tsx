import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { MentionBadge } from '@lib/slack-kit/mention-badge/mention-badge';
import { UnreadDot } from '@slack/components/tab-rail/unread-dot';
import { TabLabel } from '@slack/components/tab-rail/tab-label';

interface Props {
  isActive?: boolean;
  hasUnread?: boolean;
  badge?: number;
  shouldHideInactiveLabels?: boolean;
}

function DmsTabContent({
  isActive = false,
  hasUnread = false,
  badge,
  shouldHideInactiveLabels = false,
}: Props) {
  return (
    <>
      <div className="p-tab_rail__button__icon">
        {hasUnread && !badge && <UnreadDot />}
        <div className="p-tab_rail__button__icon_inner">
          <SvgIcon name={isActive ? 'direct-messages-filled' : 'direct-messages'} size="20" />
        </div>
      </div>
      {badge !== undefined && badge > 0 && <MentionBadge count={badge} />}
      <TabLabel label="DMs" isActive={isActive} shouldHideInactiveLabels={shouldHideInactiveLabels} />
    </>
  );
}

export default memo(DmsTabContent);
