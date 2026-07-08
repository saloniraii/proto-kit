import { UnstyledButton } from '@lib/slack-kit/button/unstyled-button';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './sidebar-upgrade-banner.module.css';

interface SidebarUpgradeBannerProps {
  title?: string;
  description?: string;
  onClick?: () => void;
}

export function SidebarUpgradeBanner({
  title = 'Salesforce Starter',
  description = 'See what you can do',
  onClick,
}: SidebarUpgradeBannerProps) {
  return (
    <div className={styles.wrap}>
      <UnstyledButton className={styles.banner} onClick={onClick}>
        <span className={styles.iconLeft} aria-hidden="true">
          <SvgIcon name="rocket" size={20} />
        </span>
        <span className={styles.copy}>
          <span className={styles.title}>{title}</span>
          <span className={styles.description}>{description}</span>
        </span>
        <span className={styles.iconRight} aria-hidden="true">
          <SvgIcon name="caret-right" size={20} />
        </span>
      </UnstyledButton>
    </div>
  );
}
