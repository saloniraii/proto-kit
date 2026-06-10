/**
 * SalesAgentDMView
 *
 * Direct message interface for the Sales Agent app in Slack.
 * Shows daily batch notifications and urgent reply alerts.
 */

import { useState } from 'react';
import { ViewHeader } from '../view-header/view-header';
import { MessageInput } from '../message-input/message-input';
import { useSalesAgent } from '../../contexts/SalesAgentContext';
import { DailyBatchNotification } from './daily-batch-notification';
import { UrgentReplyNotification } from './urgent-reply-notification';
import type { Lead } from '../../types/sales-agent';
import styles from './sales-agent-dm-view.module.css';

interface SalesAgentDMViewProps {
  onLeadClick?: (lead: Lead) => void;
}

export function SalesAgentDMView({ onLeadClick }: SalesAgentDMViewProps) {
  const { getTodaysBatch, getUrgentDrafts, getDraftById, getLeadById } = useSalesAgent();

  const todaysBatch = getTodaysBatch();
  const urgentDrafts = getUrgentDrafts();

  return (
    <div className={styles.root}>
      <ViewHeader
        channelName="Sales Agent"
        avatarSrc="images/avatar-apps/Slackbot.png"
      />

      <div className={styles.contentArea}>
        <div className={styles.scrollArea}>
          <div className={styles.feedSpacer} />

          {/* Welcome Message */}
          <div className={styles.welcomeMessage}>
            <img
              src="images/avatar-apps/Slackbot.png"
              alt="Sales Agent"
              className={styles.avatar}
            />
            <div className={styles.messageBody}>
              <div className={styles.authorRow}>
                <span className={styles.authorName}>Sales Agent</span>
                <span className={styles.appBadge}>APP</span>
                <span className={styles.timestamp}>9:00 AM</span>
              </div>
              <p className={styles.messageText}>
                Good morning! I'm your AI Sales Agent. I'll help you manage your pipeline,
                draft outreach emails, and respond to leads — all right here in Slack.
              </p>
            </div>
          </div>

          {/* Daily Batch Notification */}
          {todaysBatch && todaysBatch.draftIds.length > 0 && (
            <DailyBatchNotification batch={todaysBatch} />
          )}

          {/* Urgent Reply Notifications */}
          {urgentDrafts.map(draft => {
            const lead = draft.leadId ? getLeadById(draft.leadId) : undefined;
            return lead ? (
              <UrgentReplyNotification
                key={draft.id}
                draft={draft}
                lead={lead}
                onLeadClick={onLeadClick}
              />
            ) : null;
          })}

          {/* Empty State */}
          {(!todaysBatch || todaysBatch.draftIds.length === 0) && urgentDrafts.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}>✅</div>
              <p className={styles.emptyStateText}>
                You're all caught up! No pending drafts or urgent replies right now.
              </p>
            </div>
          )}
        </div>

        <div className={styles.composer}>
          <MessageInput
            placeholder="Message Sales Agent"
            onSend={(text) => {
              console.log('Message to Sales Agent:', text);
              // TODO: Handle free-form messages to Sales Agent
            }}
          />
        </div>
      </div>
    </div>
  );
}
