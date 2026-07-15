import { memo } from 'react';
import CreateMenuTrigger from '@slack/components/tab-rail/create-menu-trigger';
import User from '@slack/components/tab-rail/user';

interface ControlStripProps {
  userAvatar?: string;
  userStatus?: 'online' | 'away' | 'dnd' | 'offline';
}

function ControlStrip({
  userAvatar,
  userStatus,
}: ControlStripProps) {
  return (
    <div className="p-control_strip">
      <CreateMenuTrigger />
      <User
        avatar={userAvatar}
        status={userStatus}
      />
    </div>
  );
}

export default memo(ControlStrip);
