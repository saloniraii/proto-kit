import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';

function CreateMenuTrigger() {
  return (
    <button
      className="p-control_strip__circle_button p-control_strip__create_button"
      aria-label="Create new"
      data-qa="control_strip_create_button"
    >
      <div className="p-control_strip__create_button__icon">
        <SvgIcon name="plus" size="20" />
      </div>
    </button>
  );
}

export default memo(CreateMenuTrigger);
