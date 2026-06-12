import { memo, useEffect, useState } from 'react';
import { MessageKit } from '@slack/components/message-kit/message-kit';
import { WorkObjectEntity } from '@slack/components/work-object-entity/work-object-entity';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { EditableText } from '../content-editor/editable-text';
import { useContentEditor } from '../../contexts/ContentEditorContext';
import styles from '@slack/components/message-pane/connected-message-pane.module.css';
import leadEscalationStyles from './my-lead-escalations-message.module.css';
import {
  ESCALATION_ACTION_TRANSITIONS,
  ESCALATION_HANDLED_COPY,
  resolveEscalationPrimaryContent,
  USE_CASE_MAPPINGS,
  type EscalationState,
  type NotificationUseCaseId,
} from '../../data/payload-system';

interface MyLeadEscalationsMessagesProps {
  channelName: string;
  activeUseCaseId?: NotificationUseCaseId | null;
  enableLiveConversationWorkspace?: boolean;
  onOverflow: (isOverflowing: boolean) => void;
  onMentionClick?: (username: string) => void;
  onLeadRecordClick?: () => void;
  onThreadOpen?: (scenario: 'passed' | 'claimed' | 'expired') => void;
  onActionTaken?: () => void;
  onDraftReplyClick?: () => void;
  onLiveConversationClaim?: () => void;
}

function MyLeadEscalationsMessages({
  channelName: _channelName,
  activeUseCaseId,
  enableLiveConversationWorkspace,
  onOverflow,
  onMentionClick,
  onLeadRecordClick,
  onThreadOpen,
  onActionTaken,
  onDraftReplyClick,
  onLiveConversationClaim,
}: MyLeadEscalationsMessagesProps) {
  const { isEditMode, content } = useContentEditor();
  const [escalationState, setEscalationState] = useState<EscalationState>('active');
  const sourceUseCaseId =
    activeUseCaseId && activeUseCaseId in USE_CASE_MAPPINGS ? activeUseCaseId : 'live_handoff';

  useEffect(() => {
    // This channel intentionally renders one message, so overflow stays false.
    onOverflow(false);
  }, [onOverflow]);

  const isHandledState = escalationState !== 'active';
  const handlePass = () => {
    setEscalationState(ESCALATION_ACTION_TRANSITIONS.pass);
    onActionTaken?.();
  };

  const handleClaim = () => {
    setEscalationState(ESCALATION_ACTION_TRANSITIONS.claim);
    onActionTaken?.();
    if (enableLiveConversationWorkspace && sourceUseCaseId === 'live_handoff') {
      onLiveConversationClaim?.();
      return;
    }
    window.open('https://salesforce.com', '_blank', 'noopener,noreferrer');
  };

  const handleExpire = () => {
    setEscalationState(ESCALATION_ACTION_TRANSITIONS.expire);
    onActionTaken?.();
  };

  const handleThreadOpen = () => {
    if (!isHandledState) return;
    onThreadOpen?.(escalationState);
  };
  const handledState = isHandledState ? (escalationState as Exclude<EscalationState, 'active'>) : null;
  const activeDesignId = USE_CASE_MAPPINGS[sourceUseCaseId].designId;
  const activeEscalation = resolveEscalationPrimaryContent(sourceUseCaseId, content);
  const isSummarySignalDesign = activeDesignId === 'summary_signal';
  const isBatchedAsyncPayload = sourceUseCaseId === 'async_batch' || sourceUseCaseId === 'batched_escalations';
  const isSingleEmailEscalation = sourceUseCaseId === 'single_email_escalation';

  return (
    <div className={`${styles.root} ${leadEscalationStyles.messageRoot}`}>
      <div
        className={`${styles.messageList} ${!isEditMode ? leadEscalationStyles.messageListBottomAligned : ''}`.trim()}
      >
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
                    {handledState ? ESCALATION_HANDLED_COPY[handledState].title : ''}{' '}
                    <button
                      type="button"
                      className={leadEscalationStyles.mentionButton}
                      onClick={() => onMentionClick?.('Tanya Patel')}
                    >
                      @Tanya
                    </button>
                  </div>

                  <div className={leadEscalationStyles.handledBlurb}>
                    {handledState ? ESCALATION_HANDLED_COPY[handledState].blurb : ''}
                  </div>

                  <div className={leadEscalationStyles.handledActions}>
                    <button type="button" className={leadEscalationStyles.outlineAction}>Open</button>
                    <button type="button" className={leadEscalationStyles.outlineAction}>Ask Slackbot</button>
                  </div>

                  <div className={leadEscalationStyles.handledStatusLabel}>{handledState ? ESCALATION_HANDLED_COPY[handledState].status : ''}</div>
                </>
              ) : (
                <>
                  {isBatchedAsyncPayload ? (
                    <>
                      <div className={leadEscalationStyles.batchedIntro}>
                        <EditableText contentKey={`useCase.${sourceUseCaseId}.batched.intro`} fallback="Found 2 emails in the last 15 minutes to respond to" />{' '}
                        <button
                          type="button"
                          className={leadEscalationStyles.mentionButton}
                          onClick={() => onMentionClick?.('Tanya Patel')}
                        >
                          @Tanya
                        </button>
                      </div>
                      <div className={leadEscalationStyles.batchedGrid}>
                        {[1, 2].map((card) => (
                          <div key={card} className={leadEscalationStyles.batchedCard}>
                            <div className={leadEscalationStyles.batchedCardTitle}>
                              <EditableText contentKey={`useCase.${sourceUseCaseId}.batched.card${card}.title`} fallback="New Lead requests a seller" />
                            </div>
                            <div className={leadEscalationStyles.batchedCardMeta}>
                              <EditableText contentKey={`useCase.${sourceUseCaseId}.batched.card${card}.meta`} fallback="Escalated 4 hours ago" />
                            </div>
                            <div className={leadEscalationStyles.batchedCardBody}>
                              <EditableText
                                contentKey={`useCase.${sourceUseCaseId}.batched.card${card}.body`}
                                fallback={card === 1 ? 'Jordan Miller from cyber co is interested in a bulk discount for their company' : 'Alex Scenario from cyber co is interested in a bulk discount for their company'}
                                multiline
                              />
                            </div>
                            <div className={leadEscalationStyles.batchedCardActions}>
                              <button type="button" className={leadEscalationStyles.claimButton} onClick={onDraftReplyClick}>
                                <EditableText contentKey={`useCase.${sourceUseCaseId}.batched.card${card}.primary`} fallback="Draft Reply" />
                              </button>
                              <button type="button" className={leadEscalationStyles.passButton} onClick={handlePass}>
                                <EditableText contentKey={`useCase.${sourceUseCaseId}.batched.card${card}.secondary`} fallback="Pass" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className={leadEscalationStyles.timerButton}>
                        <EditableText contentKey={`useCase.${sourceUseCaseId}.batched.acceptTimer`} fallback="40 secs to accept" />
                      </div>
                      <div className={leadEscalationStyles.workItemSection}>
                        <WorkObjectEntity
                          avatarIcon="sf-lead"
                          avatarColor="rgb(var(--dt_color-plt-paprika-40))"
                          avatarIconColor="var(--dt_color-constants-white)"
                          primaryLabel="Jordan Miller"
                          secondaryLabel="Lead"
                          onClick={onLeadRecordClick}
                        />
                        <WorkObjectEntity
                          avatarIcon="sf-lead"
                          avatarColor="rgb(var(--dt_color-plt-paprika-40))"
                          avatarIconColor="var(--dt_color-constants-white)"
                          primaryLabel="Alex Scenario"
                          secondaryLabel="Lead"
                          onClick={onLeadRecordClick}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={leadEscalationStyles.headline}>
                        <EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.headline`} fallback={activeEscalation.headline} />{' '}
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
                        <span className={leadEscalationStyles.metaLabel}>| Session:</span>{' '}
                        <EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.session`} fallback={activeEscalation.session} />{' '}
                        <span className={leadEscalationStyles.metaLabel}>| Topic:</span>{' '}
                        <EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.topic`} fallback={activeEscalation.topic} />{' '}
                        <span className={leadEscalationStyles.metaLabel}>| Sentiment:</span>{' '}
                        <EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.sentiment`} fallback={activeEscalation.sentiment} />
                      </div>

                      <div className={leadEscalationStyles.summary}>
                        <div className={leadEscalationStyles.summaryTitle}>Summary</div>
                        <div>
                          <EditableText
                            contentKey={`useCase.${sourceUseCaseId}.escalation.summary.body`}
                            fallback={activeEscalation.summaryBody}
                            multiline
                          />
                        </div>
                        <ul className={leadEscalationStyles.bullets}>
                          <li><EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.summary.b1`} fallback={activeEscalation.summaryBullets[0]} /></li>
                          <li><EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.summary.b2`} fallback={activeEscalation.summaryBullets[1]} /></li>
                          <li><EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.summary.b3`} fallback={activeEscalation.summaryBullets[2]} /></li>
                        </ul>
                      </div>

                      {isSummarySignalDesign ? (
                        <div className={leadEscalationStyles.handledActions}>
                          <button type="button" className={leadEscalationStyles.outlineAction}>Open</button>
                          <button type="button" className={leadEscalationStyles.outlineAction}>Ask Slackbot</button>
                        </div>
                      ) : (
                        <>
                          <div className={leadEscalationStyles.actions}>
                            <button type="button" className={leadEscalationStyles.claimButton} onClick={handleClaim}>
                              <EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.actions.claim`} fallback={activeEscalation.claimLabel} />
                            </button>
                            {isSingleEmailEscalation && (
                              <button type="button" className={leadEscalationStyles.draftReplyButton} onClick={onDraftReplyClick}>
                                <img src="images/avatar-apps/Slackbot.png" alt="" className={leadEscalationStyles.draftReplyIcon} />
                                <EditableText
                                  contentKey="useCase.single_email_escalation.escalation.actions.draftReply"
                                  fallback="Draft Reply"
                                />
                              </button>
                            )}
                            <button type="button" className={leadEscalationStyles.passButton} onClick={handlePass}>
                              <EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.actions.pass`} fallback={activeEscalation.passLabel} />
                            </button>
                          </div>

                          <button type="button" className={leadEscalationStyles.timerButton} onClick={handleExpire}>
                            <EditableText contentKey={`useCase.${sourceUseCaseId}.escalation.actions.expire`} fallback={activeEscalation.expireLabel} />
                          </button>
                        </>
                      )}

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
