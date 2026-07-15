import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { UnreadDot } from '@slack/components/tab-rail/unread-dot';
import { TabLabel } from '@slack/components/tab-rail/tab-label';

interface Props {
  isActive?: boolean;
  hasUnread?: boolean;
  shouldHideInactiveLabels?: boolean;
}

function UnifiedFilesTabContent({
  isActive = false,
  hasUnread = false,
  shouldHideInactiveLabels = false,
}: Props) {
  return (
    <>
      <div className="p-tab_rail__button__icon">
        <div className="p-tab_rail__button__icon_inner">
          <SvgIcon name={isActive ? 'canvas-browser-filled' : 'canvas-browser'} size="20" />
        </div>
      </div>
      {hasUnread && <UnreadDot />}
      <TabLabel label="Files" isActive={isActive} shouldHideInactiveLabels={shouldHideInactiveLabels} />
    </>
  );
}

export default memo(UnifiedFilesTabContent);
