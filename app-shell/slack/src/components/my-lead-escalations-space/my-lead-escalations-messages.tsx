import { memo, useEffect, useState } from 'react';
import { MessageKit } from '@slack/components/message-kit/message-kit';
import { WorkObjectEntity } from '@slack/components/work-object-entity/work-object-entity';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from '@slack/components/message-pane/connected-message-pane.module.css';
import leadEscalationStyles from './my-lead-escalations-message.module.css';

interface MyLeadEscalationsMessagesProps {
  channelName: string;
  onOverflow: (isOverflowing: boolean) => void;
  onMentionClick?: (username: string) => void;
  onLeadRecordClick?: () => void;
  onThreadOpen?: (scenario: 'passed' | 'claimed' | 'expired') => void;
  onActionTaken?: () => void;
}

type EscalationState = 'active' | 'passed' | 'claimed' | 'expired';

function MyLeadEscalationsMessages({
  channelName: _channelName,
  onOverflow,
  onMentionClick,
  onLeadRecordClick,
  onThreadOpen,
  onActionTaken,
}: MyLeadEscalationsMessagesProps) {
  const [escalationState, setEscalationState] = useState<EscalationState>('active');

  useEffect(() => {
    // This channel intentionally renders one message, so overflow stays false.
    onOverflow(false);
  }, [onOverflow]);

  const isHandledState = escalationState !== 'active';
  const handledContext = {
    passed: {
      title: 'Passed Webchat Escalation',
      blurb: 'This conversation was passed to another queue. See thread for details.',
      status: 'Passed',
    },
    claimed: {
      title: 'Claimed Webchat Escalation',
      blurb: 'This conversation was claimed by Tanya and routed to Salesforce. See thread for details.',
      status: 'Claimed',
    },
    expired: {
      title: 'Expired Webchat Escalation',
      blurb: 'This conversation was not accepted and has been broadcasted. See thread for details.',
      status: 'Expired',
    },
  } as const;

  const handlePass = () => {
    setEscalationState('passed');
    onActionTaken?.();
  };

  const handleClaim = () => {
    setEscalationState('claimed');
    onActionTaken?.();
    window.open('https://salesforce.com', '_blank', 'noopener,noreferrer');
  };

  const handleExpire = () => {
    setEscalationState('expired');
    onActionTaken?.();
  };

  const handleThreadOpen = () => {
    if (!isHandledState) return;
    onThreadOpen?.(escalationState);
  };

  return (
    <div className={`${styles.root} ${leadEscalationStyles.messageRoot}`}>
      <div className={`${styles.messageList} ${leadEscalationStyles.messageListBottomAligned}`}>
        <MessageKit
          name="Salesforce"
          senderTag="APP"
          avatarSrc="images/avatar-apps/Salesforce.png"
          timestamp="3:32 PM"
          text={(
            <div className={leadEscalationStyles.body}>
              {isHandledState ? (
                <>
                  <div className={leadEscalationStyles.headline}>
                    {handledContext[escalationState].title}{' '}
                    <button
                      type="button"
                      className={leadEscalationStyles.mentionButton}
                      onClick={() => onMentionClick?.('Tanya Patel')}
                    >
                      @Tanya
                    </button>
                  </div>

                  <div className={leadEscalationStyles.handledBlurb}>
                    {handledContext[escalationState].blurb}
                  </div>

                  <div className={leadEscalationStyles.handledActions}>
                    <button type="button" className={leadEscalationStyles.outlineAction}>Open</button>
                    <button type="button" className={leadEscalationStyles.outlineAction}>Ask Slackbot</button>
                  </div>

                  <div className={leadEscalationStyles.handledStatusLabel}>{handledContext[escalationState].status}</div>
                </>
              ) : (
                <>
                  <div className={leadEscalationStyles.headline}>
                    Accept Web Chat in 60 Seconds{' '}
                    <button
                      type="button"
                      className={leadEscalationStyles.mentionButton}
                      onClick={() => onMentionClick?.('Tanya Patel')}
                    >
                      @Tanya
                    </button>
                  </div>

                  <div className={leadEscalationStyles.metaRow}>
                    <span className={leadEscalationStyles.metaLabel}>Lead:</span>{' '}
                    <button
                      type="button"
                      className={leadEscalationStyles.nameButton}
                      onClick={() => onMentionClick?.('Jordan Miller')}
                    >
                      Jordan Miller
                    </button>{' '}
                    <span className={leadEscalationStyles.metaLabel}>| Session:</span> 7m{' '}
                    <span className={leadEscalationStyles.metaLabel}>| Topic:</span> Pricing{' '}
                    <span className={leadEscalationStyles.metaLabel}>| Sentiment:</span> Frustrated [1]
                  </div>

                  <div className={leadEscalationStyles.summary}>
                    <div className={leadEscalationStyles.summaryTitle}>Summary</div>
                    <div>Jordan (VP) is evaluating a team of 50 at a non-profit. Interested in discounts for december.</div>
                    <ul className={leadEscalationStyles.bullets}>
                      <li>Clicked Security 2.0 3x today</li>
                      <li>Explicitly asked for a "human quote." [2]</li>
                      <li>Agent last mentioned they will check for support</li>
                    </ul>
                  </div>

                  <div className={leadEscalationStyles.actions}>
                    <button type="button" className={leadEscalationStyles.claimButton} onClick={handleClaim}>Claim</button>
                    <button type="button" className={leadEscalationStyles.passButton} onClick={handlePass}>Pass</button>
                  </div>

                  <button type="button" className={leadEscalationStyles.timerButton} onClick={handleExpire}>40 secs</button>

                  <div className={leadEscalationStyles.workItemSection}>
                    <div className={leadEscalationStyles.workItemHeader}>
                      Lead
                      <SvgIcon name="caret-down" size="14" />
                    </div>

                    <WorkObjectEntity
                      avatarIcon="sf-lead"
                      avatarColor="rgb(var(--dt_color-plt-paprika-40))"
                      avatarIconColor="var(--dt_color-constants-white)"
                      primaryLabel="Jordan Miller"
                      secondaryLabel="Lead"
                      onClick={onLeadRecordClick}
                    />
                  </div>
                </>
              )}

              {isHandledState && (
                <button type="button" className={leadEscalationStyles.threadRow} onClick={handleThreadOpen}>
                  <img src="images/avatar-apps/Salesforce.png" alt="" className={leadEscalationStyles.threadAvatar} />
                  <span className={leadEscalationStyles.threadReplyCount}>1 reply</span>
                  <span className={leadEscalationStyles.threadTime}>today at 12:00 PM</span>
                </button>
              )}
            </div>
          )}
          onMentionClick={onMentionClick}
        />
      </div>
    </div>
  );
}

export default memo(MyLeadEscalationsMessages);
