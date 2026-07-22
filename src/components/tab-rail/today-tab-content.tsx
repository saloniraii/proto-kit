import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { TabLabel } from '@slack/components/tab-rail/tab-label';
import { UnreadDot } from '@slack/components/tab-rail/unread-dot';

interface Props {
  isActive?: boolean;
  hasUnread?: boolean;
  shouldHideInactiveLabels?: boolean;
}

function TodayTabContent({
  isActive = false,
  hasUnread = false,
  shouldHideInactiveLabels = false,
}: Props) {
  return (
    <>
      <div className="p-tab_rail__button__icon">
        <div className="p-tab_rail__button__icon_inner">
          <SvgIcon name={isActive ? 'sun-filled' : 'sun'} size="20" />
        </div>
        {hasUnread && !isActive && <UnreadDot />}
      </div>
      <TabLabel label="Today" isActive={isActive} shouldHideInactiveLabels={shouldHideInactiveLabels} />
    </>
  );
}

export default memo(TodayTabContent);
