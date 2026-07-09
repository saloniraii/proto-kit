import classNames from 'classnames';
import styles from './_common.avatar.module.css';
import { AVATAR_SIZE_PX, type AvatarSize, type AvatarStatus } from './constants';

export interface BaseAvatarProps {
  src: string;
  alt?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  className?: string;
}

const imageSizeClasses: Record<AvatarSize, string> = {
  small: styles.imageSmall,
  medium: styles.imageMedium,
  large: styles.imageLarge,
};

const statusClasses: Record<AvatarStatus, string> = {
  online: styles.statusOnline,
  away: styles.statusAway,
  dnd: styles.statusDnd,
  offline: styles.statusOffline,
};

export function BaseAvatar({
  src,
  alt = 'Avatar',
  size = 'medium',
  status,
  className,
}: BaseAvatarProps) {
  const dimension = AVATAR_SIZE_PX[size];
  const showStatus = status !== undefined;

  return (
    <div
      className={classNames(styles.root, className)}
      style={{ width: `${dimension}px`, height: `${dimension}px` }}
      data-qa="avatar"
    >
      <img src={src} alt={alt} className={classNames(styles.image, imageSizeClasses[size])} />

      {showStatus && (
        <div className={styles.statusWrapper}>
          <div className={classNames(styles.statusIndicator, statusClasses[status])} />
        </div>
      )}
    </div>
  );
}
