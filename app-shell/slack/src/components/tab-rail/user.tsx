import { memo } from 'react';
import classNames from 'classnames';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';

const MASK_ID = 'mask__base-member';
const MASK_PATH = 'M1,0 H0 V1 H0.713 C0.692,0.968,0.681,0.93,0.681,0.889 C0.681,0.774,0.774,0.681,0.889,0.681 C0.93,0.681,0.968,0.692,1,0.713 V0';

interface UserProps {
  avatar?: string;
  status?: 'online' | 'away' | 'dnd' | 'offline';
  size?: number;
}

function User({
  avatar = 'images/avatar-photo/Carmen Vega.png',
  status = 'online',
  size = 36,
}: UserProps) {
  const isActive = status === 'online';
  const isDnd = status === 'dnd';

  // `const` + ternary so TS keeps the icon-name string literals (all valid
  // `IconName`s) instead of widening to `string`, which `SvgIcon`'s `name`
  // union rejects. Same branch logic as before.
  const presenceIcon = isDnd
    ? (isActive ? 'status-member-dnd-filled' : 'status-member-dnd')
    : (isActive ? 'status-member-filled' : 'status-member');

  return (
    <div className="p-ia__nav__user">
      <button
        className="p-ia__nav__user__button"
        aria-label="User menu"
        data-qa="user-button"
      >
        <div className="p-ia__nav__user__avatar" style={{ width: size, height: size }}>
          <svg style={{ position: 'absolute', width: 0, height: 0 }}>
            <clipPath id={MASK_ID} clipPathUnits="objectBoundingBox">
              <path d={MASK_PATH} />
            </clipPath>
          </svg>
          <img
            src={avatar}
            alt="User avatar"
            className="p-ia__nav__user__avatar__image"
            style={{ clipPath: `url(#${MASK_ID})` }}
          />
          <span
            className={classNames('c-avatar__presence c-presence', {
              'c-presence--active': isActive,
              'c-presence--away': !isActive,
            })}
          >
            <SvgIcon
              name={presenceIcon}
              size="inherit"
              data-qa="presence_indicator"
            />
          </span>
        </div>
      </button>
    </div>
  );
}

export default memo(User);
