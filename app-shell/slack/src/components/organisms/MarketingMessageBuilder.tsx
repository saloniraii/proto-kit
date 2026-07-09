/**
 * MarketingMessageBuilder Organism
 *
 * Form-first "Create Marketing Message" builder. Renders inside the Slack
 * workspace pane as a two-panel layout: a configuration form on the left and a
 * live email preview on the right.
 *
 * Step machine (not a chat): config → generating → preview → review.
 * Covers Table-Stakes requirements from the Maestro Marketing MVP doc as UI:
 * a free-text brief that also describes the audience (the agent identifies the
 * audience from this — existing list, new list, or selected individuals),
 * tone/brand voice, a generated preview, send test, and a human-in-the-loop
 * approval gate before "Send Now".
 *
 * No real send/persistence — this is a design prototype.
 */

import { useState, useCallback } from 'react';
import { ListSendEmailPreview } from './ListSendEmailPreview';
import { AudienceCard } from '../molecules/AudienceCard';
import { generateCampaignEmail } from '../../utils/generateListSendEmail';
import { DEFAULT_AUDIENCE_RESULT, type AudienceResult } from '../../data/mockListSendData';

// ─── Types ────────────────────────────────────────────────────────────────

type Step = 'config' | 'generating' | 'preview' | 'review';

interface GeneratedEmail {
  subject: string;
  preheader: string;
  html: string;
}

interface MarketingMessageState {
  step: Step;
  objective: string;
  tone: string;
  email: GeneratedEmail | null;
  device: 'desktop' | 'mobile';
  testSent: boolean;
  sent: boolean;
}

interface MarketingMessageBuilderProps {
  onExit: () => void;
}

// ─── Static options ──────────────────────────────────────────────────────

const TONE_OPTIONS = [
  'Friendly & warm',
  'Professional',
  'Bold & energetic',
  'Concise & direct',
  'Playful',
];

// The agent "identifies" the audience from the free-text brief. For the
// prototype this resolves to a single representative audience once generated.
const IDENTIFIED_AUDIENCE: AudienceResult = DEFAULT_AUDIENCE_RESULT;

// ─── Component ────────────────────────────────────────────────────────────

const initialState: MarketingMessageState = {
  step: 'config',
  objective: '',
  tone: '',
  email: null,
  device: 'desktop',
  testSent: false,
  sent: false,
};

export function MarketingMessageBuilder({ onExit }: MarketingMessageBuilderProps) {
  const [state, setState] = useState<MarketingMessageState>(initialState);

  const patch = useCallback((p: Partial<MarketingMessageState>) => {
    setState((prev) => ({ ...prev, ...p }));
  }, []);

  // Audience is only known once the agent has processed the brief.
  const audience = state.email ? IDENTIFIED_AUDIENCE : null;
  const canGenerate = state.objective.trim().length > 0;

  const buildEmail = useCallback(
    (s: MarketingMessageState): GeneratedEmail =>
      generateCampaignEmail({
        goal: s.objective,
        coreMessage: s.objective,
        cta: '',
        audienceName: IDENTIFIED_AUDIENCE.name,
        kpi: '',
        guardrails: '',
        layout: 'minimal',
      }),
    [],
  );

  const handleGenerate = useCallback(() => {
    setState((prev) => ({ ...prev, step: 'generating' }));
    // Simulate agent drafting latency, then show the preview.
    setTimeout(() => {
      setState((prev) => ({ ...prev, step: 'preview', email: buildEmail(prev) }));
    }, 1400);
  }, [buildEmail]);

  const handleSendTest = useCallback(() => {
    patch({ testSent: true });
    setTimeout(() => patch({ testSent: false }), 3200);
  }, [patch]);

  const previewMode =
    state.step === 'generating' ? 'generating' : state.email ? 'preview' : 'idle';

  return (
    <div style={rootStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={headerIconStyle}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="3.5" width="12" height="9" rx="1.5" stroke="#fff" strokeWidth="1.4" />
              <path d="M2.5 4.5 8 9l5.5-4.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: 800, color: 'var(--content-primary)' }}>
            Create Marketing Message
          </span>
        </div>
        <button type="button" onClick={onExit} style={saveExitStyle}>
          Save &amp; Exit
        </button>
      </div>

      {/* Two-panel body */}
      <div style={bodyStyle}>
        {/* Left: config / summary */}
        <div style={leftPanelStyle}>
          {state.step === 'config' && (
            <ConfigForm
              state={state}
              canGenerate={canGenerate}
              onChange={patch}
              onGenerate={handleGenerate}
            />
          )}

          {(state.step === 'generating' || state.step === 'preview') && (
            <PreviewActions
              state={state}
              audience={audience}
              onEdit={() => patch({ step: 'config' })}
              onSendTest={handleSendTest}
              onApprove={() => patch({ step: 'review' })}
            />
          )}

          {state.step === 'review' && (
            <ReviewSummary
              state={state}
              audience={audience}
              onBack={() => patch({ step: 'preview' })}
              onSendTest={handleSendTest}
              onSendNow={() => patch({ sent: true })}
            />
          )}
        </div>

        {/* Right: live preview */}
        <ListSendEmailPreview
          mode={previewMode}
          subject={state.email?.subject ?? ''}
          preheader={state.email?.preheader ?? ''}
          html={state.email?.html ?? ''}
          audienceName={audience?.name ?? ''}
          audienceSize={audience?.estimatedSize ?? 0}
          device={state.device}
          onDeviceChange={state.email ? (d) => patch({ device: d }) : undefined}
        />
      </div>
    </div>
  );
}

// ─── Left panel: config form ────────────────────────────────────────────

interface ConfigFormProps {
  state: MarketingMessageState;
  canGenerate: boolean;
  onChange: (p: Partial<MarketingMessageState>) => void;
  onGenerate: () => void;
}

function ConfigForm({ state, canGenerate, onChange, onGenerate }: ConfigFormProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '24px', fontWeight: 800, color: 'var(--content-primary)', margin: '0 0 6px' }}>
        Let's create your email
      </h1>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-secondary)', margin: '0 0 24px' }}>
        Build your first draft quickly with AI, then refine it your way.
      </p>

      <div style={cardStyle}>
        {/* Card header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div style={{ ...headerIconStyle, background: 'var(--color-ocean-50)' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="3.5" width="12" height="9" rx="1.5" stroke="#fff" strokeWidth="1.4" />
              <path d="M2.5 4.5 8 9l5.5-4.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 700, color: 'var(--content-primary)' }}>
            Email Configuration
          </span>
        </div>

        {/* Objective + audience brief */}
        <label style={fieldLabelStyle}>
          What's this email about, and who's it for? Tell us what you're promoting and why it matters, and
          describe your audience — an existing list, a new segment, or specific people. The agent will use this
          to identify who to send to and draft your first version.
        </label>
        <textarea
          value={state.objective}
          onChange={(e) => onChange({ objective: e.target.value })}
          placeholder="e.g. 'We're launching a summer sale with 20% off all plans. Send this to contacts who bought last summer but haven't ordered in the last 90 days.'"
          style={textareaStyle}
        />

        {/* Tone */}
        <label style={{ ...fieldLabelStyle, marginTop: '20px' }}>How should this email sound?</label>
        <select
          value={state.tone}
          onChange={(e) => onChange({ tone: e.target.value })}
          style={selectStyle}
        >
          <option value="">Select tone…</option>
          {TONE_OPTIONS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Generate */}
      <button
        type="button"
        disabled={!canGenerate}
        onClick={onGenerate}
        style={{
          ...primaryBtnStyle,
          marginTop: '16px',
          opacity: canGenerate ? 1 : 0.5,
          cursor: canGenerate ? 'pointer' : 'not-allowed',
        }}
      >
        Generate Email
      </button>
    </div>
  );
}

// ─── Left panel: preview actions ─────────────────────────────────────────

interface PreviewActionsProps {
  state: MarketingMessageState;
  audience: AudienceResult | null;
  onEdit: () => void;
  onSendTest: () => void;
  onApprove: () => void;
}

function PreviewActions({ state, audience, onEdit, onSendTest, onApprove }: PreviewActionsProps) {
  const generating = state.step === 'generating';
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '24px', fontWeight: 800, color: 'var(--content-primary)', margin: '0 0 6px' }}>
        {generating ? 'Drafting your email…' : 'Here’s your draft'}
      </h1>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-secondary)', margin: '0 0 24px' }}>
        {generating
          ? 'Building your first draft from your brief.'
          : 'Review the preview on the right. Refine your inputs, send yourself a test, or approve to continue.'}
      </p>

      {!generating && (
        <>
          {audience && (
            <div style={{ marginBottom: '16px' }}>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 700, color: 'var(--content-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', margin: '0 0 8px' }}>
                Audience the agent identified
              </p>
              <AudienceCard
                name={audience.name}
                criteria={audience.criteria}
                estimatedSize={audience.estimatedSize}
                sampleContacts={audience.sampleContacts}
              />
            </div>
          )}

          <div style={cardStyle}>
            <SummaryRow label="Objective" value={state.objective} />
            <SummaryRow label="Tone" value={state.tone || 'Not set'} last />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
            <button type="button" onClick={onApprove} style={primaryBtnStyle}>
              Approve &amp; continue
            </button>
            <button type="button" onClick={onSendTest} style={secondaryBtnStyle}>
              {state.testSent ? '✓ Test sent to you' : 'Send me a test'}
            </button>
            <button type="button" onClick={onEdit} style={ghostBtnStyle}>
              Edit inputs
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Left panel: review / approval gate ──────────────────────────────────

interface ReviewSummaryProps {
  state: MarketingMessageState;
  audience: AudienceResult | null;
  onBack: () => void;
  onSendTest: () => void;
  onSendNow: () => void;
}

function ReviewSummary({ state, audience, onBack, onSendTest, onSendNow }: ReviewSummaryProps) {
  if (state.sent) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', height: '100%', gap: '14px', padding: '40px 20px' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--color-jade-40)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M5 12.5 10 17.5 19 7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '22px', fontWeight: 800, color: 'var(--content-primary)', margin: 0 }}>
          Campaign sent
        </h1>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-secondary)', margin: 0, maxWidth: '320px' }}>
          Your email is on its way to {audience ? `${audience.estimatedSize.toLocaleString()} contacts in ${audience.name}` : 'your audience'}.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '24px', fontWeight: 800, color: 'var(--content-primary)', margin: '0 0 6px' }}>
        Review &amp; send
      </h1>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-secondary)', margin: '0 0 24px' }}>
        Here's everything I've prepared. Nothing goes out until you approve.
      </p>

      <div style={cardStyle}>
        <SummaryRow label="Audience" value={audience ? `${audience.name} · ${audience.estimatedSize.toLocaleString()} contacts` : 'Not set'} />
        <SummaryRow label="Subject" value={state.email?.subject ?? '—'} />
        <SummaryRow label="Tone" value={state.tone || 'Not set'} last />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
        <button type="button" onClick={onSendNow} style={primaryBtnStyle}>
          Send Now
        </button>
        <button type="button" onClick={onSendTest} style={secondaryBtnStyle}>
          {state.testSent ? '✓ Test sent to you' : 'Send test'}
        </button>
        <button type="button" onClick={onBack} style={ghostBtnStyle}>
          Back to preview
        </button>
      </div>
    </div>
  );
}

// ─── Small presentational helpers ────────────────────────────────────────

function SummaryRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div style={{
      display: 'flex',
      gap: '12px',
      padding: '10px 0',
      borderBottom: last ? 'none' : '1px solid var(--outline-secondary)',
    }}>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 700, color: 'var(--content-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', minWidth: '110px', flexShrink: 0 }}>
        {label}
      </span>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-primary)', lineHeight: 1.4 }}>
        {value}
      </span>
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────

const rootStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  minWidth: 0,
  background: 'var(--base-primary)',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: '50px',
  padding: '0 20px',
  borderBottom: '1px solid var(--outline-tertiary)',
  flexShrink: 0,
};

const headerIconStyle: React.CSSProperties = {
  width: '26px',
  height: '26px',
  borderRadius: '6px',
  background: 'var(--color-ocean-60)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const saveExitStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '13px',
  fontWeight: 600,
  color: 'var(--content-secondary)',
  background: 'transparent',
  border: '1px solid var(--outline-secondary)',
  borderRadius: '6px',
  padding: '6px 14px',
  cursor: 'pointer',
};

const bodyStyle: React.CSSProperties = {
  display: 'flex',
  flex: 1,
  minHeight: 0,
};

const leftPanelStyle: React.CSSProperties = {
  flex: '1 1 0',
  minWidth: 0,
  overflow: 'auto',
  padding: '28px 32px',
};

const cardStyle: React.CSSProperties = {
  border: '1px solid var(--outline-secondary)',
  borderRadius: '12px',
  background: '#fff',
  padding: '20px',
};

const fieldLabelStyle: React.CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-sans)',
  fontSize: '11px',
  fontWeight: 700,
  color: 'var(--content-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  marginBottom: '8px',
  lineHeight: 1.4,
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  minHeight: '96px',
  resize: 'vertical',
  fontFamily: 'var(--font-sans)',
  fontSize: '14px',
  color: 'var(--content-primary)',
  padding: '12px',
  border: '1px solid var(--outline-secondary)',
  borderRadius: '8px',
  boxSizing: 'border-box',
  outline: 'none',
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  fontFamily: 'var(--font-sans)',
  fontSize: '14px',
  color: 'var(--content-primary)',
  padding: '10px 12px',
  border: '1px solid var(--outline-secondary)',
  borderRadius: '8px',
  boxSizing: 'border-box',
  background: '#fff',
  cursor: 'pointer',
};

const primaryBtnStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '15px',
  fontWeight: 700,
  color: '#fff',
  background: 'var(--color-ocean-50)',
  border: 'none',
  borderRadius: '8px',
  padding: '12px 20px',
  cursor: 'pointer',
};

const secondaryBtnStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '14px',
  fontWeight: 600,
  color: 'var(--color-ocean-60)',
  background: 'var(--surface-highlight-1)',
  border: '1px solid var(--outline-secondary)',
  borderRadius: '8px',
  padding: '10px 20px',
  cursor: 'pointer',
};

const ghostBtnStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '14px',
  fontWeight: 600,
  color: 'var(--content-secondary)',
  background: 'transparent',
  border: 'none',
  borderRadius: '8px',
  padding: '8px 20px',
  cursor: 'pointer',
};
