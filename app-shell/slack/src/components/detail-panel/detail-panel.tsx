/**
 * DetailPanel Organism
 *
 * Slides in from the right alongside the main pane (pushes it, doesn't overlay).
 * 320px fixed width. Spec: figma.com/...?node-id=27473:63090
 */

import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { EditableText } from '../content-editor/editable-text';

// ─── Field row ────────────────────────────────────────────────────────────────

interface FieldRowProps {
  label: string;
  value: React.ReactNode;
}

function FieldRow({ label, value }: FieldRowProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        alignItems: 'flex-start',
        width: '100%',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          flex: '1 0 0',
          minWidth: '100px',
          maxWidth: '144px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-family-default)',
            fontWeight: 400,
            fontSize: '15px',
            lineHeight: '22px',
            color: 'var(--dt_color-content-ter)',
            margin: 0,
          }}
        >
          {label}
        </p>
      </div>
      <div
        style={{
          flex: '1 0 0',
          minWidth: '140px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
        }}
      >
        {typeof value === 'string' ? (
          <p
            style={{
              fontFamily: 'var(--font-family-default)',
              fontWeight: 400,
              fontSize: '15px',
              lineHeight: '22px',
              color: 'var(--dt_color-content-pry)',
              margin: 0,
            }}
          >
            {value}
          </p>
        ) : (
          value
        )}
      </div>
    </div>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

interface StatusBadgeProps {
  label: string;
  color: string;
}

function StatusBadge({ label, color }: StatusBadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        height: '20px',
        paddingLeft: '6px',
        paddingRight: '6px',
        borderRadius: '4px',
        backgroundColor: color,
        fontFamily: 'var(--font-family-default)',
        fontWeight: 700,
        fontSize: '12px',
        lineHeight: '16px',
        color: 'var(--dt_color-constants-white)',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

// ─── Tab bar ──────────────────────────────────────────────────────────────────

interface TabBarProps {
  active: 'details' | 'conversations';
  onTabChange: (tab: 'details' | 'conversations') => void;
}

function TabBar({ active, onTabChange }: TabBarProps) {
  const tab = (id: 'details' | 'conversations', label: string) => {
    const isActive = active === id;
    return (
      <button
        onClick={() => onTabChange(id)}
        style={{
          fontFamily: 'var(--font-family-default)',
          fontWeight: isActive ? 700 : 400,
          fontSize: '15px',
          lineHeight: '22px',
          color: isActive ? 'var(--dt_color-content-pry)' : 'var(--dt_color-content-sec)',
          background: 'none',
          border: 'none',
          borderBottom: isActive ? '2px solid var(--dt_color-content-pry)' : '2px solid transparent',
          paddingBottom: '8px',
          paddingLeft: '4px',
          paddingRight: '4px',
          cursor: 'pointer',
          marginBottom: '-1px',
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: '4px',
        alignItems: 'center',
        padding: '0 8px',
        height: '42px',
        borderBottom: '1px solid var(--dt_color-otl-ter)',
        flexShrink: 0,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {tab('details', 'Details')}
      {tab('conversations', 'Conversations')}
    </div>
  );
}

// ─── Header icon button ───────────────────────────────────────────────────────

function HeaderIconButton({ icon, label, onClick }: { icon: 'arrow-left' | 'arrow-right' | 'edit' | 'close' | 'share'; label: string; onClick?: () => void }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      style={{
        width: '28px',
        height: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        borderRadius: '4px',
        background: 'none',
        cursor: 'pointer',
        color: 'var(--dt_color-content-sec)',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--dt_color-surf-pry)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
    >
      <SvgIcon name={icon} size="18" />
    </button>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export interface LeadDetailData {
  name: string;
  company: string;
  title?: string;
  email?: string;
  phone?: string;
  status?: string;
  statusColor?: string;
  owner?: string;
  createdDate?: string;
  leadSource?: string;
  website?: string;
  notes?: string;
}

interface DetailPanelProps {
  lead: LeadDetailData;
  onClose: () => void;
}

export function DetailPanel({ lead, onClose }: DetailPanelProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'conversations'>('details');

  return (
    <div
      style={{
        width: '320px',
        flexShrink: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--dt_color-constants-white)',
        borderLeft: '1px solid var(--dt_color-otl-ter)',
        borderRadius: '0 6px 6px 0',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* ── Sticky header ── */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          height: '48px',
          alignItems: 'center',
          paddingLeft: '20px',
          paddingRight: '8px',
          paddingTop: '6px',
          paddingBottom: '6px',
          flexShrink: 0,
          backgroundColor: 'var(--dt_color-constants-white)',
          borderBottom: '1px solid var(--dt_color-otl-ter)',
          zIndex: 2,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* Title + type */}
        <div style={{ display: 'flex', flex: '1 0 0', alignItems: 'center', gap: '8px', minWidth: '1px', overflow: 'hidden' }}>
          <span
            style={{
              fontFamily: 'var(--font-family-default)',
              fontWeight: 900,
              fontSize: '18px',
              lineHeight: '24px',
              color: 'var(--dt_color-content-pry)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flexShrink: 1,
            }}
          >
            <EditableText contentKey="detailPanel.header.title" fallback="Lead" />
          </span>
          <span
            style={{
              fontFamily: 'var(--font-family-default)',
              fontWeight: 400,
              fontSize: '13px',
              lineHeight: '18px',
              color: 'var(--dt_color-content-ter)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flexShrink: 1,
            }}
          >
            <EditableText contentKey="detailPanel.header.subtitle" fallback="Salesforce CRM" />
          </span>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0px', flexShrink: 0 }}>
          <HeaderIconButton icon="arrow-left" label="Refresh" />
          <HeaderIconButton icon="edit" label="Edit" />
          <HeaderIconButton icon="share" label="Open in browser" />
          <HeaderIconButton icon="close" label="Close" onClick={onClose} />
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div
        style={{
          flex: '1 0 0',
          minHeight: '1px',
          overflowY: 'auto',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Title section */}
        <div
          style={{
            padding: '20px 20px 16px',
            borderBottom: '1.5px solid var(--dt_color-otl-ter)',
            flexShrink: 0,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-family-default)',
              fontWeight: 900,
              fontSize: '22px',
              lineHeight: '30px',
              color: 'var(--dt_color-content-pry)',
              margin: '0 0 6px',
            }}
          >
            {lead.name}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {lead.status && (
              <StatusBadge label={lead.status} color={lead.statusColor ?? 'rgb(var(--dt_color-plt-ocean-50))'} />
            )}
            {lead.company && (
              <span
                style={{
                  fontFamily: 'var(--font-family-default)',
                  fontWeight: 400,
                  fontSize: '13px',
                  lineHeight: '18px',
                  color: 'var(--dt_color-content-sec)',
                }}
              >
                {lead.company}
              </span>
            )}
          </div>
        </div>

        {/* Tab bar */}
        <TabBar active={activeTab} onTabChange={setActiveTab} />

        {/* Tab content */}
        {activeTab === 'details' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              padding: '16px 20px',
              flex: 1,
            }}
          >
            {lead.title && <FieldRow label="Title" value={lead.title} />}
            {lead.email && <FieldRow label="Email" value={lead.email} />}
            {lead.phone && <FieldRow label="Phone" value={lead.phone} />}
            {lead.company && <FieldRow label="Company" value={lead.company} />}
            {lead.leadSource && <FieldRow label="Lead Source" value={lead.leadSource} />}
            {lead.owner && <FieldRow label="Lead Owner" value={lead.owner} />}
            {lead.createdDate && <FieldRow label="Created" value={lead.createdDate} />}
            {lead.website && <FieldRow label="Website" value={lead.website} />}
            {lead.notes && <FieldRow label="Notes" value={lead.notes} />}
          </div>
        )}

        {activeTab === 'conversations' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 20px',
              flex: 1,
              gap: '8px',
            }}
          >
            <p
              style={{
                fontFamily: 'var(--font-family-default)',
                fontWeight: 400,
                fontSize: '15px',
                lineHeight: '22px',
                color: 'var(--dt_color-content-sec)',
                margin: 0,
                textAlign: 'center',
              }}
            >
              <EditableText contentKey="detailPanel.conversations.emptyTitle" fallback="No conversations yet." />
            </p>
            <p
              style={{
                fontFamily: 'var(--font-family-default)',
                fontWeight: 400,
                fontSize: '13px',
                lineHeight: '18px',
                color: 'var(--dt_color-content-ter)',
                margin: 0,
                textAlign: 'center',
              }}
            >
              <EditableText
                contentKey="detailPanel.conversations.emptyBody"
                fallback="Conversations linked to this lead will appear here."
                multiline
              />
            </p>
          </div>
        )}
      </div>

      {/* ── Sticky footer ── */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
          padding: '12px 20px',
          borderTop: '1px solid var(--dt_color-otl-ter)',
          flexShrink: 0,
          backgroundColor: 'var(--dt_color-constants-white)',
        }}
      >
        <FooterButton label={<EditableText contentKey="detailPanel.footer.openInBrowser" fallback="Open in Browser" />} icon="share" />
        <FooterButton label={<EditableText contentKey="detailPanel.footer.edit" fallback="Edit" />} icon="edit" />
      </div>
    </div>
  );
}

// ─── Footer button ────────────────────────────────────────────────────────────

function FooterButton({ label, icon, onClick }: { label: React.ReactNode; icon: 'share' | 'edit'; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        height: '32px',
        paddingLeft: '12px',
        paddingRight: '12px',
        borderRadius: '4px',
        border: '1px solid var(--dt_color-otl-sec)',
        backgroundColor: 'var(--dt_color-constants-white)',
        fontFamily: 'var(--font-family-default)',
        fontWeight: 700,
        fontSize: '13px',
        lineHeight: '18px',
        color: 'var(--dt_color-content-pry)',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--dt_color-surf-pry)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--dt_color-constants-white)'; }}
    >
      <SvgIcon name={icon} size="16" />
      {label}
    </button>
  );
}

// useState needs to be imported
import { useState } from 'react';
