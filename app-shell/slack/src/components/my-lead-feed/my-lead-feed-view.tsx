import { memo, useState } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import MessagePaneInput from '@slack/components/message-pane-input/message-pane-input';
import styles from './my-lead-feed-view.module.css';

const FEED_TABS = [
  { id: 'messages', label: 'Messages', icon: 'message', iconFilled: 'message-filled' },
  { id: 'approvals', label: 'Approvals', icon: 'ai-workflow', iconFilled: 'ai-workflow-filled' },
] as const;

type DraftState = 'pending_review' | 'approved';

function MyLeadFeedView() {
  const [activeTab, setActiveTab] = useState('messages');
  const [draftState, setDraftState] = useState<DraftState>('pending_review');
  const [isEditing, setIsEditing] = useState(false);
  const [draftBody, setDraftBody] = useState(
    "Hi Jordan,\n\nThanks for your reply. I'd be happy to walk you through pricing options and the best plan for your team.\n\nI can also set up a 20-minute call this week with a solutions specialist.\n\nBest,\nCarmen Vega"
  );

  return (
    <div className={styles.root}>
      <ViewHeader channelName="my-lead-feed" icon="sf-lead">
        <ChannelTabBar
          tabs={[...FEED_TABS]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </ViewHeader>

      <div className={styles.body}>
        {activeTab === 'messages' ? (
          <div className={styles.messageNotification}>
            <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
            <div className={styles.messageBody}>
              <div className={styles.senderRow}>
                <span className={styles.sender}>Salesforce</span>
                <span className={styles.appBadge}>APP</span>
                <span className={styles.timestamp}>just now</span>
              </div>
              <p className={styles.messageTitle}>New customer reply requires approval</p>
              <p className={styles.messageCopy}>
                Buyer Engagement Agent drafted a response for Jordan Miller. Review, edit, and approve to send as Tanya.
              </p>
              <div className={styles.messageActions}>
                <button type="button" className={styles.primaryButton} onClick={() => setActiveTab('approvals')}>
                  Open Approval
                </button>
                <button type="button" className={styles.secondaryButton} onClick={() => setActiveTab('approvals')}>
                  View Draft
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <img src="images/avatar-apps/Salesforce.png" alt="" className={styles.avatar} />
              <div>
                <div className={styles.senderRow}>
                  <span className={styles.sender}>Salesforce</span>
                  <span className={styles.appBadge}>APP</span>
                  <span className={styles.timestamp}>just now</span>
                </div>
                <p className={styles.title}>New customer reply requires review before send</p>
              </div>
            </div>

            <p className={styles.summary}>
              The Buyer Engagement Agent drafted a response to Jordan Miller. Review and approve before sending from yourself.
            </p>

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
                    className={styles.primaryButton}
                    onClick={() => setDraftState('approved')}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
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
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.inputWrap}>
          <MessagePaneInput channelName="my-lead-feed" />
        </div>
      </div>
    </div>
  );
}

export default memo(MyLeadFeedView);
