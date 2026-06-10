/**
 * DailyBatchNotification - Placeholder
 * Shows "Review Today's Batch (X Drafts)" button
 */

import { useSalesAgent } from '../../contexts/SalesAgentContext';
import type { DailyBatch } from '../../types/sales-agent';

export function DailyBatchNotification({ batch }: { batch: DailyBatch }) {
  const { getDraftById } = useSalesAgent();
  const draftCount = batch.draftIds.length;

  return (
    <div style={{ padding: '8px 16px', margin: '8px 16px', backgroundColor: 'rgb(var(--dt_color-plt-ocean-95))', borderRadius: '8px', border: '1px solid rgb(var(--dt_color-plt-ocean-80))' }}>
      <p style={{ margin: '0 0 8px', fontWeight: 700 }}>📬 Your daily batch is ready</p>
      <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--dt_color-content-sec)' }}>
        I've prepared {draftCount} email draft{draftCount !== 1 ? 's' : ''} for your review.
      </p>
      <button style={{
        padding: '8px 16px',
        backgroundColor: 'rgb(var(--dt_color-plt-ocean-60))',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontWeight: 600,
        cursor: 'pointer'
      }}>
        Review Today's Batch ({draftCount} Drafts)
      </button>
    </div>
  );
}
