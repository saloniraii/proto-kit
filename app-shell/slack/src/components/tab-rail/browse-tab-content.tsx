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

function BrowseTabContent({
  isActive = false,
  hasUnread = false,
  badge,
  shouldHideInactiveLabels = false,
}: Props) {
  return (
    <>
      <div className="p-tab_rail__button__icon">
        <div className="p-tab_rail__button__icon_inner">
          <SvgIcon name="ellipsis-horizontal-filled" size="20" />
        </div>
        {hasUnread && !badge && <UnreadDot />}
      </div>
      {badge !== undefined && badge > 0 && <MentionBadge count={badge} />}
      <TabLabel label="More" isActive={isActive} shouldHideInactiveLabels={shouldHideInactiveLabels} />
    </>
  );
}

export default memo(BrowseTabContent);
