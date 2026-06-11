import { memo, useState } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import MessagePaneInput from '@slack/components/message-pane-input/message-pane-input';
import { EditableText } from '../content-editor/editable-text';
import { useContentEditor } from '../../contexts/ContentEditorContext';
import styles from './my-lead-feed-view.module.css';

const FEED_TABS = [
  { id: 'messages', label: 'Messages', icon: 'message', iconFilled: 'message-filled' },
  { id: 'approvals', label: 'Approvals', icon: 'ai-workflow', iconFilled: 'ai-workflow-filled' },
] as const;

type DraftState = 'pending_review' | 'approved';

function MyLeadFeedView() {
  const { content } = useContentEditor();
  const [activeTab, setActiveTab] = useState('messages');
  const [draftState, setDraftState] = useState<DraftState>('pending_review');
  const [isEditing, setIsEditing] = useState(false);
  const [draftBody, setDraftBody] = useState(
    content(
      'leadFeed.approval.draftBody',
      "Hi Jordan,\n\nThanks for your reply. I'd be happy to walk you through pricing options and the best plan for your team.\n\nI can also set up a 20-minute call this week with a solutions specialist.\n\nBest,\nCarmen Vega"
    )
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
              <p className={styles.messageTitle}>
                <EditableText contentKey="leadFeed.message.title" fallback="New customer reply requires approval" />
              </p>
              <p className={styles.messageCopy}>
                <EditableText
                  contentKey="leadFeed.message.copy"
                  fallback="Buyer Engagement Agent drafted a response for Jordan Miller. Review, edit, and approve to send as Tanya."
                  multiline
                />
              </p>
              <div className={styles.messageActions}>
                <button type="button" className={styles.primaryButton} onClick={() => setActiveTab('approvals')}>
                  <EditableText contentKey="leadFeed.message.openApproval" fallback="Open Approval" />
                </button>
                <button type="button" className={styles.secondaryButton} onClick={() => setActiveTab('approvals')}>
                  <EditableText contentKey="leadFeed.message.viewDraft" fallback="View Draft" />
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
                <p className={styles.title}>
                  <EditableText
                    contentKey="leadFeed.approval.title"
                    fallback="New customer reply requires review before send"
                  />
                </p>
              </div>
            </div>

            <p className={styles.summary}>
              <EditableText
                contentKey="leadFeed.approval.summary"
                fallback="The Buyer Engagement Agent drafted a response to Jordan Miller. Review and approve before sending from yourself."
                multiline
              />
            </p>

            <div className={styles.metaRow}>
              <span className={styles.metaPill}>
                <EditableText contentKey="leadFeed.approval.pill.lead" fallback="Lead: Jordan Miller" />
              </span>
              <span className={styles.metaPill}>
                <EditableText contentKey="leadFeed.approval.pill.channel" fallback="Channel: Email" />
              </span>
              <span className={styles.metaPill}>Status: {draftState === 'pending_review' ? 'Needs Review' : 'Approved & Sending'}</span>
            </div>

            <div className={styles.draftSection}>
              <div className={styles.draftHeader}>
                <div className={styles.draftTitleWrap}>
                  <span className={styles.draftTitle}>
                    <EditableText contentKey="leadFeed.approval.draft.title" fallback="Draft Email" />
                  </span>
                  <span className={styles.fromAddress}>
                    <EditableText contentKey="leadFeed.approval.from" fallback="From: Tanya Patel <tpatel@acmeinc.com>" />
                  </span>
                </div>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={() => setDraftState('approved')}
                  >
                    <EditableText contentKey="leadFeed.approval.action.approve" fallback="Approve" />
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => setIsEditing((prev) => !prev)}
                  >
                    <EditableText
                      contentKey={isEditing ? 'leadFeed.approval.action.doneEditing' : 'leadFeed.approval.action.edit'}
                      fallback={isEditing ? 'Done Editing' : 'Edit'}
                    />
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
