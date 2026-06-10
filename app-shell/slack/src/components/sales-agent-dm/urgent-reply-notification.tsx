/**
 * UrgentReplyNotification - Placeholder
 * Shows collapsed urgent reply with [Expand] button
 */

import { useState } from 'react';
import { useSalesAgent } from '../../contexts/SalesAgentContext';
import type { EmailDraft, Lead } from '../../types/sales-agent';

interface Props {
  draft: EmailDraft;
  lead: Lead;
  onLeadClick?: (lead: Lead) => void;
}

export function UrgentReplyNotification({ draft, lead, onLeadClick }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [editedBody, setEditedBody] = useState(draft.body);
  const { approveDraft, editDraft, sendDraft } = useSalesAgent();

  return (
    <div style={{ padding: '12px 16px', margin: '8px 16px', backgroundColor: 'rgb(var(--dt_color-plt-tomato-95))', borderRadius: '8px', border: '2px solid rgb(var(--dt_color-plt-tomato-60))' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ fontSize: '18px' }}>🔥</span>
        <p style={{ margin: 0, fontWeight: 700 }}>Urgent: {lead.name} replied</p>
      </div>

      {!expanded ? (
        <>
          <p style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--dt_color-content-sec)', fontStyle: 'italic' }}>
            "{draft.metadata?.leadReplyPreview?.substring(0, 80)}..."
          </p>
          <button
            onClick={() => setExpanded(true)}
            style={{ padding: '6px 12px', backgroundColor: 'rgb(var(--dt_color-plt-tomato-60))', color: 'white', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            Expand & Review Draft
          </button>
        </>
      ) : (
        <>
          <div style={{ marginBottom: '12px', padding: '12px', backgroundColor: 'white', borderRadius: '6px', border: '1px solid var(--dt_color-otl-sec)' }}>
            <p style={{ margin: '0 0 8px', fontWeight: 600, fontSize: '13px' }}>Subject: {draft.subject}</p>
            <textarea
              value={editedBody}
              onChange={(e) => setEditedBody(e.target.value)}
              style={{ width: '100%', minHeight: '150px', padding: '8px', fontFamily: 'inherit', fontSize: '14px', border: '1px solid var(--dt_color-otl-ter)', borderRadius: '4px', resize: 'vertical' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => {
                if (editedBody !== draft.body) {
                  editDraft(draft.id, editedBody);
                }
                approveDraft(draft.id);
                sendDraft(draft.id);
              }}
              style={{ padding: '8px 16px', backgroundColor: 'rgb(var(--dt_color-plt-grass-50))', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
            >
              Approve & Send
            </button>
            <button
              onClick={() => setExpanded(false)}
              style={{ padding: '8px 16px', backgroundColor: 'transparent', color: 'var(--dt_color-content-pry)', border: '1px solid var(--dt_color-otl-sec)', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
            >
              Collapse
            </button>
          </div>
        </>
      )}
    </div>
  );
}
