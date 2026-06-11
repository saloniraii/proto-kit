import { memo, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { EditableText } from '../content-editor/editable-text';
import styles from './salesforce-app-channel-view.module.css';
import { SALESFORCE_APP_USE_CASES, USE_CASE_MAPPINGS, type NotificationUseCaseId } from '../../data/payload-system';

const TABS = [
  { id: 'messages', label: 'Messages', icon: 'message', iconFilled: 'message-filled' },
  { id: 'activity', label: 'Activity', icon: 'history', iconFilled: 'history' },
] as const;

function PayloadCard({
  useCaseId,
  title,
  body,
  status,
  summary,
}: {
  useCaseId: string;
  title: ReactNode;
  body: ReactNode;
  status: ReactNode;
  summary?: { text: ReactNode; bullets: ReactNode[] };
}) {
  return (
    <div className={styles.message}>
      <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
      <div className={styles.messageBody}>
        <div className={styles.meta}>
          <span className={styles.sender}>Salesforce</span>
          <span className={styles.badge}>APP</span>
          <span className={styles.time}>just now</span>
        </div>
        <div className={styles.title}>{title}</div>
        <div className={styles.body}>{body}</div>
        {summary && (
          <div className={styles.summary}>
            <div className={styles.summaryTitle}>Summary</div>
            <div>{summary.text}</div>
            <ul className={styles.summaryBullets}>
              {summary.bullets.map((item, index) => (
                <li key={`${useCaseId}-bullet-${index}`}>{item}</li>
              ))}
            </ul>
          </div>
        )}
        <div className={styles.actions}>
          <button type="button" className={styles.primaryAction}>Open</button>
          <button type="button" className={styles.secondaryAction}>Ask Slackbot</button>
        </div>
        <div className={styles.status}>Status: {status} | AI generated</div>
      </div>
    </div>
  );
}

function HandledPayloadCard({
  title,
  body,
  status,
}: {
  title: ReactNode;
  body: ReactNode;
  status: ReactNode;
}) {
  return (
    <div className={styles.message}>
      <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
      <div className={styles.messageBody}>
        <div className={styles.meta}>
          <span className={styles.sender}>Salesforce</span>
          <span className={styles.badge}>APP</span>
          <span className={styles.time}>just now</span>
        </div>
        <div className={styles.title}>{title}</div>
        <div className={styles.body}>{body}</div>
        <div className={styles.actions}>
          <button type="button" className={styles.secondaryAction}>Open Thread</button>
          <button type="button" className={styles.secondaryAction}>View History</button>
        </div>
        <div className={styles.status}>Status: {status} | Handled Payload</div>
      </div>
    </div>
  );
}

function BatchedPayloadCard() {
  return (
    <div className={styles.message}>
      <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
      <div className={styles.messageBody}>
        <div className={styles.meta}>
          <span className={styles.sender}>Salesforce</span>
          <span className={styles.badge}>APP</span>
          <span className={styles.time}>just now</span>
        </div>
        <div className={styles.title}>
          <EditableText contentKey="useCase.batched_escalations.title" fallback="Batched Escalations Ready" />
        </div>
        <div className={styles.body}>
          <EditableText
            contentKey="useCase.batched_escalations.body"
            fallback="Multiple escalated conversations were grouped into one payload for faster review."
            multiline
          />
        </div>
        <div className={styles.summary}>
          <div className={styles.summaryTitle}>Batch Summary</div>
          <ul className={styles.summaryBullets}>
            <li><EditableText contentKey="useCase.batched_escalations.item1" fallback="6 escalations grouped by urgency and SLA." /></li>
            <li><EditableText contentKey="useCase.batched_escalations.item2" fallback="3 require approval before outbound response." /></li>
            <li><EditableText contentKey="useCase.batched_escalations.item3" fallback="2 are near SLA and need immediate owner assignment." /></li>
          </ul>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.primaryAction}>Open Batch</button>
          <button type="button" className={styles.secondaryAction}>Assign Queue Owner</button>
        </div>
        <div className={styles.status}>Status: Batched | Payload 3</div>
      </div>
    </div>
  );
}

function SuccessLeadPayloadCard({
  useCaseId,
  onLeadClick,
  onMentionClick,
  onOpenThread,
  onMeetingPrep,
}: {
  useCaseId: 'meeting_booked' | 'hot_qualified_lead';
  onLeadClick?: () => void;
  onMentionClick?: () => void;
  onOpenThread: () => void;
  onMeetingPrep: () => void;
}) {
  return (
    <div className={styles.message}>
      <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
      <div className={styles.messageBody}>
        <div className={styles.meta}>
          <span className={styles.sender}>Salesforce</span>
          <span className={styles.badge}>APP</span>
          <span className={styles.time}>3:32 PM</span>
        </div>
        <div className={styles.meetingHeadline}>
          <span className={styles.celebration}>🎉</span>{' '}
          <EditableText
            contentKey={`useCase.${useCaseId}.payload2.headlinePrefix`}
            fallback={useCaseId === 'meeting_booked' ? 'New Meeting Booked with' : 'Hot Qualified Lead from'}
          />{' '}
          <button type="button" className={styles.inlineLinkButton} onClick={onLeadClick}>
            <EditableText contentKey={`useCase.${useCaseId}.payload2.leadName`} fallback="Jordan Miller" />
          </button>{' '}
          <button type="button" className={styles.inlineMentionButton} onClick={onMentionClick}>
            <EditableText contentKey={`useCase.${useCaseId}.payload2.ownerMention`} fallback="@Tanya" />
          </button>
        </div>
        <div className={styles.body}>
          <EditableText
            contentKey={`useCase.${useCaseId}.payload2.body`}
            fallback={
              useCaseId === 'meeting_booked'
                ? 'Congratulations! A new meeting has been booked for next Tuesday by a hot lead from your website.'
                : 'Great news! A high-intent lead has been qualified and is ready for immediate seller follow-up.'
            }
            multiline
          />
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.secondaryAction}>
            <EditableText contentKey={`useCase.${useCaseId}.payload2.primary`} fallback="Open" />
          </button>
          <button type="button" className={`${styles.secondaryAction} ${styles.meetingPrepButton}`} onClick={onMeetingPrep}>
            <img src="images/avatar-apps/Slackbot.png" alt="" className={styles.slackbotButtonIcon} />
            {useCaseId === 'meeting_booked' ? (
              'Prep for Meeting'
            ) : (
              <EditableText
                contentKey={`useCase.${useCaseId}.payload2.secondary`}
                fallback="Ask Slackbot"
              />
            )}
          </button>
        </div>
        <div className={styles.status}>
          <EditableText contentKey={`useCase.${useCaseId}.payload2.statusLabel`} fallback="Heads Up" />
        </div>
        <button type="button" className={styles.threadReplyRow} onClick={onOpenThread}>
          <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.threadReplyAvatar} />
          <span className={styles.threadReplyCount}>1 reply</span>
          <span className={styles.threadReplyTime}>today at 12:32 PM</span>
        </button>
        <div className={styles.workItemSection}>
          <div className={styles.workItemHeader}>
            <EditableText contentKey={`useCase.${useCaseId}.payload2.entityLabel`} fallback="Lead" />
          </div>
          <button type="button" className={styles.workItemRow} onClick={onLeadClick}>
            <span className={styles.workItemAvatar}><SvgIcon name="user" size="16" /></span>
            <span className={styles.workItemTextWrap}>
              <span className={styles.workItemPrimary}>
                <EditableText contentKey={`useCase.${useCaseId}.payload2.leadName`} fallback="Jordan Miller" />
              </span>
              <span className={styles.workItemSecondary}>
                <EditableText contentKey={`useCase.${useCaseId}.payload2.entityLabel`} fallback="Lead" />
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface SalesforceAppChannelViewProps {
  activeUseCaseId?: NotificationUseCaseId | null;
  onMeetingPrepRequest?: (useCaseId: 'meeting_booked' | 'hot_qualified_lead') => void;
  onLeadRecordClick?: () => void;
  onMentionClick?: (username: string) => void;
}

function SalesforceAppChannelView({
  activeUseCaseId,
  onMeetingPrepRequest,
  onLeadRecordClick,
  onMentionClick,
}: SalesforceAppChannelViewProps) {
  const [activeTab, setActiveTab] = useState('messages');
  const [draftState, setDraftState] = useState<'pending_review' | 'approved'>('pending_review');
  const [isEditing, setIsEditing] = useState(false);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [threadUseCase, setThreadUseCase] = useState<'meeting_booked' | 'hot_qualified_lead' | null>(null);
  const [draftBody, setDraftBody] = useState(
    "Hi Jordan,\n\nThanks for your reply. I'd be happy to walk you through pricing options and recommend the best package for your team.\n\nWould Thursday at 2:30 PM PT work for a quick call?\n\nBest,\nTanya Patel"
  );
  const useCaseContent = {
    meeting_booked: {
      title: 'New meeting booked',
      body: 'A qualified buyer booked a meeting from the latest nurture campaign. Review context and prep handoff notes.',
      status: 'Meeting Booked',
      summary: {
        text: 'A high-fit prospect booked a meeting from the outbound nurture stream.',
        bullets: [
          'Meeting scheduled for Thursday at 2:30 PM PT.',
          'Prospect engaged with pricing and implementation pages before booking.',
          'Seller should review transcript notes and tailor discovery agenda.',
        ],
      },
    },
    hot_qualified_lead: {
      title: 'Hot lead qualified',
      body: 'A high-intent lead crossed qualification threshold with strong buying signals and requested next-step details.',
      status: 'Qualified',
      summary: {
        text: 'Lead reached qualification threshold after repeat engagement in the last 24 hours.',
        bullets: [
          'Multiple pricing page visits and product comparison interactions.',
          'Explicit request for next steps and timeline.',
          'Recommended immediate outreach from assigned seller.',
        ],
      },
    },
  } as const;
  const currentUseCase = activeUseCaseId && activeUseCaseId in USE_CASE_MAPPINGS ? activeUseCaseId : null;
  const currentDesign = currentUseCase ? USE_CASE_MAPPINGS[currentUseCase].designId : null;
  const showApprovalPayload = currentDesign === 'approval_review' || currentUseCase === null;
  const showBatchedPayload = currentUseCase === 'batched_escalations' || currentDesign === 'summary_signal';
  const showHandledPayload = currentUseCase !== null && currentDesign === 'escalation_handled' && currentUseCase !== 'meeting_booked';
  const showMeetingBookedPayload = currentUseCase === 'meeting_booked';
  const showDefaultCollection = currentUseCase === null;
  const orderedSalesforceUseCases = currentUseCase && SALESFORCE_APP_USE_CASES.includes(currentUseCase)
    ? [currentUseCase, ...SALESFORCE_APP_USE_CASES.filter((id) => id !== currentUseCase)]
    : SALESFORCE_APP_USE_CASES;

  useEffect(() => {
    if (!activeUseCaseId) return;
    setActiveTab('messages');
    setIsApprovalModalOpen(false);
    setIsEditing(false);
    setDraftState('pending_review');
    setThreadUseCase(null);
  }, [activeUseCaseId]);

  return (
    <div className={styles.root}>
      <div className={styles.mainShell}>
        <div className={styles.primaryPane}>
          <ViewHeader channelName="Salesforce" avatarSrc="images/avatar-apps/Salesforce.png">
            <ChannelTabBar tabs={[...TABS]} activeTab={activeTab} onTabChange={setActiveTab} />
          </ViewHeader>

          <div className={styles.messagesShell}>
            <div className={styles.content}>
              {activeTab === 'messages' && showApprovalPayload && showDefaultCollection && (
                <div className={styles.approvalMessage}>
                  <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
                  <div className={styles.messageBody}>
                    <div className={styles.meta}>
                      <span className={styles.sender}>Salesforce</span>
                      <span className={styles.badge}>APP</span>
                      <span className={styles.time}>just now</span>
                    </div>
                    <div className={styles.title}>New customer reply requires approval</div>
                    <div className={styles.body}>
                      Buyer Engagement Agent drafted a response for Jordan Miller. Review and approve before sending as Tanya.
                    </div>
                    <div className={styles.messageActions}>
                      <button
                        type="button"
                        className={`${styles.primaryAction} ${styles.openApprovalPrimary}`}
                        onClick={() => setIsApprovalModalOpen(true)}
                      >
                        Open Approval
                      </button>
                      <button
                        type="button"
                        className={styles.secondaryAction}
                        onClick={() => setIsApprovalModalOpen(true)}
                      >
                        View Draft
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'messages' && showApprovalPayload && showDefaultCollection && (
                <>
                  {orderedSalesforceUseCases.map((useCaseId) => {
                    const item = useCaseContent[useCaseId];
                    return (
                      <PayloadCard
                        key={useCaseId}
                        useCaseId={useCaseId}
                        title={(
                          <EditableText contentKey={`useCase.${useCaseId}.title`} fallback={item.title} />
                        )}
                        body={(
                          <EditableText contentKey={`useCase.${useCaseId}.body`} fallback={item.body} multiline />
                        )}
                        status={(
                          <EditableText contentKey={`useCase.${useCaseId}.status`} fallback={item.status} />
                        )}
                        summary={{
                          text: (
                            <EditableText
                              contentKey={`useCase.${useCaseId}.summary.text`}
                              fallback={item.summary.text}
                              multiline
                            />
                          ),
                          bullets: item.summary.bullets.map((bullet, index) => (
                            <EditableText
                              key={`summary-bullet-${useCaseId}-${index}`}
                              contentKey={`useCase.${useCaseId}.summary.bullet${index + 1}`}
                              fallback={bullet}
                            />
                          )),
                        }}
                      />
                    );
                  })}
                </>
              )}

              {activeTab === 'messages' && showHandledPayload && currentUseCase && (
                <HandledPayloadCard
                  title={<EditableText contentKey={`useCase.${currentUseCase}.title`} fallback="Handled Escalation" />}
                  body={<EditableText contentKey={`useCase.${currentUseCase}.body`} fallback="This escalation has transitioned to a handled-state payload." multiline />}
                  status={<EditableText contentKey={`useCase.${currentUseCase}.status`} fallback="Handled" />}
                />
              )}

              {activeTab === 'messages' && showMeetingBookedPayload && (
                <SuccessLeadPayloadCard
                  useCaseId="meeting_booked"
                  onLeadClick={onLeadRecordClick}
                  onMentionClick={() => onMentionClick?.('Tanya Patel')}
                  onOpenThread={() => setThreadUseCase('meeting_booked')}
                  onMeetingPrep={() => onMeetingPrepRequest?.('meeting_booked')}
                />
              )}

              {activeTab === 'messages' && currentUseCase === 'hot_qualified_lead' && (
                <SuccessLeadPayloadCard
                  useCaseId="hot_qualified_lead"
                  onLeadClick={onLeadRecordClick}
                  onMentionClick={() => onMentionClick?.('Tanya Patel')}
                  onOpenThread={() => setThreadUseCase('hot_qualified_lead')}
                  onMeetingPrep={() => onMeetingPrepRequest?.('hot_qualified_lead')}
                />
              )}

              {activeTab === 'messages' && showBatchedPayload && <BatchedPayloadCard />}
            </div>
          </div>

          <div className={styles.footer}>
            {activeTab === 'messages' ? (
              <div className={styles.inputDisabled} role="status" aria-live="polite">
                Sending messages to this app has been turned off.
              </div>
            ) : null}
          </div>
        </div>

        {threadUseCase && (
          <div className={styles.threadPanelDock}>
            <div className={styles.threadPanel}>
              <div className={styles.threadPanelHeader}>
                <div className={styles.threadPanelTitle}>Thread</div>
                <button type="button" className={styles.modalClose} onClick={() => setThreadUseCase(null)} aria-label="Close thread">×</button>
              </div>
              <div className={styles.threadPanelBody}>
                <div className={styles.threadSourceMessage}>
                  <div className={styles.meta}>
                    <span className={styles.sender}>Salesforce</span>
                    <span className={styles.badge}>APP</span>
                    <span className={styles.time}>12:32 PM</span>
                  </div>
                  <div className={styles.body}>
                    <EditableText
                      contentKey={`useCase.${threadUseCase}.thread.parent`}
                      fallback={
                        threadUseCase === 'meeting_booked'
                          ? '🎉 New Meeting Booked with Jordan Miller @Tanya\nCongratulations! A new meeting has been booked for next Tuesday by a hot lead from your website.'
                          : '🎉 Hot Qualified Lead from Jordan Miller @Tanya\nGreat news! A high-intent lead has been qualified and is ready for immediate seller follow-up.'
                      }
                      multiline
                    />
                  </div>
                </div>
                <div className={styles.threadRepliesDivider}>
                  <span className={styles.threadRepliesCount}>1 reply</span>
                  <span className={styles.threadRepliesRule} />
                </div>
                <div className={styles.summary}>
                  <div className={styles.summaryTitle}>Full Summary</div>
                  <p className={styles.summaryParagraph}>
                    <EditableText
                      contentKey={`useCase.${threadUseCase}.thread.summaryParagraph1`}
                      fallback={
                        threadUseCase === 'meeting_booked'
                          ? 'Jordan followed a high-intent path through pricing and implementation content before booking, then asked for a clearer breakdown they can use with both procurement and technical stakeholders. The conversation signals confidence in fit but uncertainty around package boundaries, rollout sequence, and what support is included after handoff, so the call should lead with decision structure rather than feature detail.'
                          : 'Jordan progressed from early evaluation to explicit buying intent with repeated return visits and direct next-step requests. Their context suggests urgency and internal pressure to align quickly, with emphasis on selecting an option that balances speed, risk, and stakeholder confidence, which means the discussion should anchor on practical adoption path and immediate business outcomes.'
                      }
                      multiline
                    />
                  </p>
                  <p className={styles.summaryParagraph}>
                    <EditableText
                      contentKey={`useCase.${threadUseCase}.thread.summaryParagraph2`}
                      fallback={
                        threadUseCase === 'meeting_booked'
                          ? 'Recommended meeting flow: confirm success criteria in the buyer\'s language, present one primary package recommendation with tradeoffs called out, and align on a realistic implementation checkpoint plan. Close by confirming the exact follow-up assets to send within 24 hours: commercial framing, timeline assumptions, and named onboarding owners so momentum is preserved after the meeting.'
                          : 'Recommended meeting flow: validate urgency, restate qualification evidence, and walk through one clear recommendation tied to implementation confidence and measurable value. Close by confirming stakeholder map, next decision checkpoint, and a concrete follow-up package that includes timeline assumptions, ownership model, and decision-ready commercial options.'
                      }
                      multiline
                    />
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {isApprovalModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsApprovalModalOpen(false)}>
          <div className={styles.modalDialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitle}>New customer reply requires approval</div>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setIsApprovalModalOpen(false)}
                aria-label="Close approval modal"
              >
                x
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.metaRow}>
                <span className={styles.metaPill}>Lead: Jordan Miller</span>
                <span className={styles.metaPill}>Channel: Email</span>
                <span className={styles.metaPill}>Status: {draftState === 'pending_review' ? 'Needs Review' : 'Approved & Sending'}</span>
              </div>

              <div className={styles.draftSection}>
                <div className={styles.draftHeader}>
                  <div className={styles.draftTitleWrap}>
                    <span className={styles.draftTitle}>Draft Email</span>
                    <span className={styles.fromAddress}>From: Tanya Patel &lt;tpatel@acmeinc.com&gt;</span>
                  </div>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.primaryAction}
                      onClick={() => setDraftState('approved')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryAction}
                      onClick={() => setIsEditing((prev) => !prev)}
                    >
                      {isEditing ? 'Done Editing' : 'Edit'}
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <textarea
                    className={styles.editor}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                  />
                ) : (
                  <pre className={styles.preview}>{draftBody}</pre>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(SalesforceAppChannelView);
