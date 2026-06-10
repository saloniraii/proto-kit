import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './teams-home.module.css';

export function TeamsTitleBar() {
  return (
    <header className={styles.titleBar}>
      <div className={styles.titleBarLeft}>
        <button type="button" className={styles.titleBarIconButton} aria-label="Apps menu">
          <SvgIcon name="apps" size="14" />
        </button>
        <button type="button" className={styles.titleBarIconButton} aria-label="Back">
          <SvgIcon name="caret-left" size="14" />
        </button>
        <button type="button" className={styles.titleBarIconButton} aria-label="Forward">
          <SvgIcon name="caret-right" size="14" />
        </button>
      </div>

      <div className={styles.titleBarSearch}>
        <SvgIcon name="search" size="14" />
        <span>Search</span>
      </div>

      <div className={styles.titleBarRight}>
        <button type="button" className={styles.titleBarIconButton} aria-label="More">
          <SvgIcon name="ellipsis-horizontal-filled" size="14" />
        </button>
        <button type="button" className={styles.profilePill}>
          GJ
        </button>
      </div>
    </header>
  );
}
