import { memo, useState } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import styles from './salesforce-app-channel-view.module.css';

const TABS = [
  { id: 'messages', label: 'Messages', icon: 'message', iconFilled: 'message-filled' },
  { id: 'activity', label: 'Activity', icon: 'history', iconFilled: 'history' },
] as const;

function PayloadCard({
  title,
  body,
  status,
  summary,
}: {
  title: string;
  body: string;
  status: string;
  summary?: { text: string; bullets: string[] };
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
              {summary.bullets.map((item) => (
                <li key={item}>{item}</li>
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

function SalesforceAppChannelView() {
  const [activeTab, setActiveTab] = useState('messages');
  const [draftState, setDraftState] = useState<'pending_review' | 'approved'>('pending_review');
  const [isEditing, setIsEditing] = useState(false);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [draftBody, setDraftBody] = useState(
    "Hi Jordan,\n\nThanks for your reply. I'd be happy to walk you through pricing options and recommend the best package for your team.\n\nWould Thursday at 2:30 PM PT work for a quick call?\n\nBest,\nTanya Patel"
  );

  return (
    <div className={styles.root}>
      <ViewHeader channelName="Salesforce" avatarSrc="images/avatar-apps/Salesforce.png">
        <ChannelTabBar tabs={[...TABS]} activeTab={activeTab} onTabChange={setActiveTab} />
      </ViewHeader>

      <div className={styles.content}>
        {activeTab === 'messages' && (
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

        {activeTab === 'messages' && (
          <>
            <PayloadCard
              title="New meeting booked"
              body="A qualified buyer booked a meeting from the latest nurture campaign. Review context and prep handoff notes."
              status="Meeting Booked"
              summary={{
                text: 'A high-fit prospect booked a meeting from the outbound nurture stream.',
                bullets: [
                  'Meeting scheduled for Thursday at 2:30 PM PT.',
                  'Prospect engaged with pricing and implementation pages before booking.',
                  'Seller should review transcript notes and tailor discovery agenda.',
                ],
              }}
            />
            <PayloadCard
              title="Hot lead qualified"
              body="A high-intent lead crossed qualification threshold with strong buying signals and requested next-step details."
              status="Qualified"
              summary={{
                text: 'Lead reached qualification threshold after repeat engagement in the last 24 hours.',
                bullets: [
                  'Multiple pricing page visits and product comparison interactions.',
                  'Explicit request for next steps and timeline.',
                  'Recommended immediate outreach from assigned seller.',
                ],
              }}
            />
          </>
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

      <div className={styles.footer}>
        {activeTab === 'messages' ? (
          <div className={styles.inputDisabled} role="status" aria-live="polite">
            Sending messages to this app has been turned off.
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default memo(SalesforceAppChannelView);
