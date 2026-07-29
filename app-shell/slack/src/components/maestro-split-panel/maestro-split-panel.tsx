/**
 * MaestroSplitPanel
 *
 * Wraps MaestroConversationView in a split panel layout with Slackbot header
 */

import { ViewHeader } from '@slack/components/view-header/view-header';
import { MaestroConversationView } from '@slack/components/maestro-conversation-view/maestro-conversation-view';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './maestro-split-panel.module.css';

export function MaestroSplitPanel() {
  return (
    <div className={styles.root}>
      <ViewHeader
        channelName="Slackbot"
        avatarSrc="images/avatar-apps/Slackbot.png"
      >
        <div className={styles.tabs}>
          <button className={`${styles.tab} ${styles.tabActive}`}>
            <SvgIcon name="message" size="18" />
            <span>Messages</span>
          </button>
          <button className={styles.tab}>
            <SvgIcon name="clock" size="18" />
            <span>History</span>
          </button>
          <button className={styles.tab}>
            <span>More</span>
            <SvgIcon name="chevron-down" size="18" />
          </button>
          <button className={styles.tab}>
            <SvgIcon name="plus" size="18" />
          </button>
        </div>
      </ViewHeader>

      <div className={styles.scrollArea}>
        <MaestroConversationView />
      </div>
    </div>
  );
}
