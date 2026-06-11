/**
 * Sales Agent specific blocks for Slackbot conversations
 * Lead lists, draft reviews, bulk actions
 */

import { useState } from 'react';
import { Tag } from '@lib/slack-kit/tag/tag';
import { useSalesAgent } from '../../contexts/SalesAgentContext';
import type { Lead, EmailDraft } from '../../types/sales-agent';
import styles from './slackbot-blocks.module.css';

// ─── ProspectList ───────────────────────────────────────────────────────────

interface ProspectListProps {
  prospects: Array<{
    name: string;
    company: string;
    title: string;
    industry?: string;
    score?: number;
  }>;
  onAssign?: (index: number) => void;
  onAssignAll?: () => void;
}

export function ProspectList({ prospects, onAssign, onAssignAll }: ProspectListProps) {
  return (
    <div style={{
      backgroundColor: 'var(--dt_color-constants-white)',
      border: '1px solid var(--dt_color-otl-ter)',
      borderRadius: '8px',
      overflow: 'hidden',
      maxWidth: '600px',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px',
        backgroundColor: 'rgb(var(--dt_color-plt-ocean-95))',
        borderBottom: '1px solid var(--dt_color-otl-ter)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontWeight: 600, fontSize: '14px' }}>
          Found {prospects.length} prospects
        </span>
        {onAssignAll && (
          <button
            onClick={onAssignAll}
            style={{
              padding: '4px 12px',
              backgroundColor: 'rgb(var(--dt_color-plt-ocean-60))',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Assign All to Agent
          </button>
        )}
      </div>

      {/* List */}
      {prospects.map((prospect, index) => (
        <div
          key={index}
          style={{
            padding: '12px 16px',
            borderBottom: index < prospects.length - 1 ? '1px solid var(--dt_color-otl-ter)' : 'none',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, marginBottom: '2px' }}>
              {prospect.name}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--dt_color-content-sec)' }}>
              {prospect.title} at {prospect.company}
            </div>
            {prospect.industry && (
              <div style={{ marginTop: '4px' }}>
                <Tag label={prospect.industry} size="small" />
              </div>
            )}
          </div>
          {prospect.score !== undefined && (
            <div style={{
              padding: '4px 8px',
              backgroundColor: 'rgb(var(--dt_color-plt-grass-95))',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 600,
              color: 'rgb(var(--dt_color-plt-grass-50))',
            }}>
              {prospect.score}% match
            </div>
          )}
          {onAssign && (
            <button
              onClick={() => onAssign(index)}
              style={{
                padding: '6px 12px',
                backgroundColor: 'transparent',
                color: 'rgb(var(--dt_color-plt-ocean-60))',
                border: '1px solid rgb(var(--dt_color-plt-ocean-60))',
                borderRadius: '4px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Assign Agent
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── DraftReviewCard ────────────────────────────────────────────────────────

interface DraftReviewCardProps {
  leadName: string;
  leadCompany: string;
  subject: string;
  body: string;
  onApprove?: () => void;
  onEdit?: (newBody: string) => void;
  status?: 'pending' | 'approved' | 'edited';
}

export function DraftReviewCard({
  leadName,
  leadCompany,
  subject,
  body,
  onApprove,
  onEdit,
  status = 'pending',
}: DraftReviewCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedBody, setEditedBody] = useState(body);

  const handleSaveEdit = () => {
    if (onEdit) {
      onEdit(editedBody);
    }
    setIsEditing(false);
  };

  return (
    <div style={{
      backgroundColor: 'var(--dt_color-constants-white)',
      border: '1px solid var(--dt_color-otl-ter)',
      borderRadius: '8px',
      overflow: 'hidden',
      maxWidth: '600px',
      marginBottom: '12px',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px',
        backgroundColor: status === 'approved'
          ? 'rgb(var(--dt_color-plt-grass-95))'
          : 'rgb(var(--dt_color-plt-ocean-95))',
        borderBottom: '1px solid var(--dt_color-otl-ter)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '14px' }}>
            {leadName} at {leadCompany}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--dt_color-content-sec)', marginTop: '2px' }}>
            Subject: {subject}
          </div>
        </div>
        {status === 'approved' && (
          <div style={{
            padding: '4px 8px',
            backgroundColor: 'rgb(var(--dt_color-plt-grass-50))',
            color: 'white',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 600,
          }}>
            ✓ Approved
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '16px' }}>
        {isEditing ? (
          <textarea
            value={editedBody}
            onChange={(e) => setEditedBody(e.target.value)}
            style={{
              width: '100%',
              minHeight: '200px',
              padding: '12px',
              border: '1px solid var(--dt_color-otl-sec)',
              borderRadius: '4px',
              fontFamily: 'inherit',
              fontSize: '14px',
              lineHeight: '1.5',
              resize: 'vertical',
            }}
          />
        ) : (
          <div style={{
            whiteSpace: 'pre-wrap',
            fontSize: '14px',
            lineHeight: '1.6',
            color: 'var(--dt_color-content-pry)',
          }}>
            {editedBody}
          </div>
        )}
      </div>

      {/* Actions */}
      {status === 'pending' && (
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--dt_color-otl-ter)',
          display: 'flex',
          gap: '8px',
        }}>
          {isEditing ? (
            <>
              <button
                onClick={handleSaveEdit}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'rgb(var(--dt_color-plt-grass-50))',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Save & Approve
              </button>
              <button
                onClick={() => {
                  setEditedBody(body);
                  setIsEditing(false);
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'transparent',
                  color: 'var(--dt_color-content-pry)',
                  border: '1px solid var(--dt_color-otl-sec)',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onApprove}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'rgb(var(--dt_color-plt-grass-50))',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Approve & Send
              </button>
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'transparent',
                  color: 'var(--dt_color-content-pry)',
                  border: '1px solid var(--dt_color-otl-sec)',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Edit
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── BulkDraftReview ────────────────────────────────────────────────────────

interface BulkDraftReviewProps {
  drafts: Array<{
    id: string;
    leadName: string;
    leadCompany: string;
    subject: string;
    body: string;
  }>;
  onApproveAll?: () => void;
  onApproveIndividual?: (draftId: string) => void;
  approvedIds?: string[];
}

export function BulkDraftReview({
  drafts,
  onApproveAll,
  onApproveIndividual,
  approvedIds = [],
}: BulkDraftReviewProps) {
  const pendingCount = drafts.filter(d => !approvedIds.includes(d.id)).length;

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px',
      }}>
        <span style={{ fontSize: '14px', color: 'var(--dt_color-content-sec)' }}>
          {pendingCount} of {drafts.length} pending approval
        </span>
        {pendingCount > 0 && onApproveAll && (
          <button
            onClick={onApproveAll}
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgb(var(--dt_color-plt-grass-50))',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Approve All ({pendingCount})
          </button>
        )}
      </div>

      {drafts.map((draft) => (
        <DraftReviewCard
          key={draft.id}
          leadName={draft.leadName}
          leadCompany={draft.leadCompany}
          subject={draft.subject}
          body={draft.body}
          status={approvedIds.includes(draft.id) ? 'approved' : 'pending'}
          onApprove={() => onApproveIndividual?.(draft.id)}
        />
      ))}
    </div>
  );
}

interface DraftedEmailPreviewCardProps {
  subject: string;
  senderName: string;
  senderAvatarSrc?: string;
  message: string;
  footer: string;
}

export function DraftedEmailPreviewCard({
  subject,
  senderName,
  senderAvatarSrc = 'images/avatar-photo/Zoey Maxwell.png',
  message,
  footer,
}: DraftedEmailPreviewCardProps) {
  return (
    <div style={{ border: '1px solid var(--dt_color-otl-ter)', borderRadius: '14px', overflow: 'hidden', background: '#fff', maxWidth: '620px', boxShadow: '0 1px 0 rgba(0,0,0,0.04)' }}>
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--dt_color-otl-ter)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(var(--dt_color-plt-ocean-50)), rgb(var(--dt_color-plt-indigo-60)))', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
          ✉
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ fontSize: 'var(--dt_static_type-size-xlarge)', fontWeight: 700, color: 'var(--dt_color-content-pry)', lineHeight: 1.25 }}>{subject}</div>
          <div style={{ fontSize: 'var(--dt_static_type-size-large)', color: 'var(--dt_color-content-sec)' }}>Email</div>
        </div>
      </div>
      <div style={{ padding: '14px' }}>
        <div style={{ fontSize: 'var(--dt_static_type-size-large)', color: 'var(--dt_color-content-sec)', marginBottom: '8px' }}>From</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <img src={senderAvatarSrc} alt="" style={{ width: '30px', height: '30px', borderRadius: '8px', objectFit: 'cover' }} />
          <span style={{ fontSize: 'var(--dt_static_type-size-xlarge)', fontWeight: 500, color: 'var(--dt_color-content-pry)' }}>{senderName}</span>
        </div>
        <div style={{ fontSize: 'var(--dt_static_type-size-large)', color: 'var(--dt_color-content-sec)', marginBottom: '8px' }}>Message</div>
        <div style={{ whiteSpace: 'pre-wrap', fontSize: 'var(--dt_static_type-size-xlarge)', lineHeight: 1.42, color: 'var(--dt_color-content-pry)' }}>{message}</div>
      </div>
      <div style={{ borderTop: '1px solid var(--dt_color-otl-ter)', padding: '10px 14px', fontSize: 'var(--dt_static_type-size-large)', color: 'var(--dt_color-content-sec)', background: '#fcfcfd' }}>
        {footer}
      </div>
    </div>
  );
}
