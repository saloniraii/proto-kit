import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { TabLabel } from '@slack/components/tab-rail/tab-label';

interface Props {
  isActive?: boolean;
  shouldHideInactiveLabels?: boolean;
}

function AgentforceTabContent({
  isActive = false,
  shouldHideInactiveLabels = false,
}: Props) {
  return (
    <>
      <div className="p-tab_rail__button__icon">
        <div className="p-tab_rail__button__icon_inner">
          <SvgIcon name={isActive ? 'agentforce-filled' : 'agentforce'} size="20" />
        </div>
      </div>
      <TabLabel label="Agentforce" isActive={isActive} shouldHideInactiveLabels={shouldHideInactiveLabels} />
    </>
  );
}

export default memo(AgentforceTabContent);
