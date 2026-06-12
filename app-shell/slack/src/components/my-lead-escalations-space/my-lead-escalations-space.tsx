import { memo, useState } from 'react';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import MyLeadEscalationsHeader from './my-lead-escalations-header';
import MyLeadEscalationsMessages from './my-lead-escalations-messages';
import MyLeadEscalationsComposer from './my-lead-escalations-composer';
import MyLeadEscalationsHowItWorksCanvas from './my-lead-escalations-how-it-works-canvas';
import MyLeadEscalationsListView from './my-lead-escalations-list-view';
import { useContentEditor } from '../../contexts/ContentEditorContext';
import styles from './my-lead-escalations-space.module.css';
import type { NotificationUseCaseId } from '../../data/payload-system';

interface MyLeadEscalationsSpaceProps {
  channelName: string;
  icon?: IconName;
  avatarSrc?: string;
  memberCount?: number;
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
  onMentionClick?: (username: string) => void;
  onLeadRecordClick?: () => void;
  onThreadOpen?: (scenario: 'passed' | 'claimed' | 'expired') => void;
  onActionTaken?: () => void;
  activeUseCaseId?: NotificationUseCaseId | null;
  onDraftReplyClick?: () => void;
  enableLiveConversationWorkspace?: boolean;
  onLiveConversationClaim?: () => void;
}

function MyLeadEscalationsSpace({
  channelName,
  icon,
  avatarSrc,
  memberCount = 12,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
  onMentionClick,
  onLeadRecordClick,
  onThreadOpen,
  onActionTaken,
  activeUseCaseId,
  onDraftReplyClick,
  enableLiveConversationWorkspace,
  onLiveConversationClaim,
}: MyLeadEscalationsSpaceProps) {
  const { isEditMode } = useContentEditor();
  const [isMessageListOverflowing, setIsMessageListOverflowing] = useState(false);
  const [activeTab, setActiveTab] = useState('messages');
  const hideBorder = !isMessageListOverflowing;
  const isHowItWorksTab = activeTab === 'how-it-works';
  const isEscalationsTab = activeTab === 'escalations';

  return (
    <div className={`${styles.root} ${isEditMode ? styles.editMode : ''}`.trim()}>
      <MyLeadEscalationsHeader
        channelName={channelName}
        icon={icon}
        avatarSrc={avatarSrc}
        memberCount={memberCount}
        hideBorder={hideBorder}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onMembersClick={onMembersClick}
        onHuddleClick={onHuddleClick}
        onSearchClick={onSearchClick}
      />

      <div className={styles.primaryViewBody}>
        {isHowItWorksTab ? (
          <MyLeadEscalationsHowItWorksCanvas />
        ) : isEscalationsTab ? (
          <MyLeadEscalationsListView />
        ) : (
          <MyLeadEscalationsMessages
            channelName={channelName}
            activeUseCaseId={activeUseCaseId}
            enableLiveConversationWorkspace={enableLiveConversationWorkspace}
            onOverflow={setIsMessageListOverflowing}
            onMentionClick={onMentionClick}
            onLeadRecordClick={onLeadRecordClick}
            onThreadOpen={onThreadOpen}
            onActionTaken={onActionTaken}
            onDraftReplyClick={onDraftReplyClick}
            onLiveConversationClaim={onLiveConversationClaim}
          />
        )}
      </div>

      {!isHowItWorksTab && !isEscalationsTab && (
        <div className={styles.messagePaneFooter}>
          <div className={styles.messagePaneInput}>
            <MyLeadEscalationsComposer channelName={channelName} />
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(MyLeadEscalationsSpace);
