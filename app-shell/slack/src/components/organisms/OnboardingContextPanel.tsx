import { AgendaItem } from '../molecules/AgendaItem';
import { Button } from '../atoms/Button';
import { OBJECT_SAMPLE_RECORDS, FAKE_MEETINGS, FAKE_CALL_SUMMARIES } from '../../data/onboardingData';

export type PanelView = 'none' | 'profiles' | 'object_preview' | 'today';

interface OnboardingContextPanelProps {
  view: PanelView;
  answers: Record<string, string>;
  websiteResearch: { company: string; domain: string; description: string; industry: string; biz: string } | null;
  phase: string;
  onMeetingPrep: (index: number) => void;
  onRecommendUpdates: (callId: string) => void;
  currentObjectKey?: string;
  todayCards?: { agenda: boolean; calls: boolean };
}

const ROLE_LABELS: Record<string, string> = { sales_rep: 'Sales Rep', sales_manager: 'Sales Manager', support_agent: 'Support Agent', founder: 'Founder / Executive', other: 'Other' };
const BIZ_LABELS: Record<string, string> = { products: 'Physical Products', services: 'Professional Services', saas: 'SaaS / Subscriptions', mixed: 'Mixed' };
const IND_LABELS: Record<string, string> = { technology: 'Technology', financial: 'Financial Services', healthcare: 'Healthcare', manufacturing: 'Manufacturing', retail: 'Retail / E-commerce', other: 'Other' };
const SIZE_LABELS: Record<string, string> = { solo: 'Solo', small: '2–5 people', medium: '6–20 people', large: '20+ people' };
const PRIO_LABELS: Record<string, string> = { leads: 'Tracking new leads', deals: 'Closing deals faster', support: 'Supporting existing customers', all: 'All of the above' };

const OBJECT_LABELS: Record<string, { emoji: string; label: string }> = {
  leads: { emoji: '🎯', label: 'Leads' },
  contacts: { emoji: '👤', label: 'Contacts' },
  accounts: { emoji: '🏢', label: 'Accounts' },
  deals: { emoji: '📈', label: 'Opportunities' },
};

export function OnboardingContextPanel({ view, answers, websiteResearch, phase, onMeetingPrep, onRecommendUpdates, currentObjectKey, todayCards }: OnboardingContextPanelProps) {
  if (view === 'none') return null;

  const profileReady = phase === 'config' || phase === 'actions' || phase === 'done';

  const userFields: { label: string; value: string }[] = [];
  userFields.push({ label: 'Name', value: 'Eddie Cliff' });
  if (answers.role) userFields.push({ label: 'Role', value: ROLE_LABELS[answers.role] || answers.role });
  if (answers.team_size) userFields.push({ label: 'Team Size', value: SIZE_LABELS[answers.team_size] || answers.team_size });
  if (answers.priority) userFields.push({ label: 'Focus', value: PRIO_LABELS[answers.priority] || answers.priority });
  if (answers.existing_data) userFields.push({ label: 'Existing Data', value: answers.existing_data });

  const companyFields: { label: string; value: string }[] = [];
  if (websiteResearch) {
    companyFields.push({ label: 'Company', value: websiteResearch.company });
    companyFields.push({ label: 'Domain', value: websiteResearch.domain });
    companyFields.push({ label: 'Description', value: websiteResearch.description });
    companyFields.push({ label: 'Industry', value: IND_LABELS[websiteResearch.industry] || websiteResearch.industry });
    companyFields.push({ label: 'Business Type', value: BIZ_LABELS[websiteResearch.biz] || websiteResearch.biz });
  } else {
    if (answers.website) companyFields.push({ label: 'Domain', value: answers.website });
    if (answers.industry) companyFields.push({ label: 'Industry', value: IND_LABELS[answers.industry] || answers.industry });
    if (answers.business_type) companyFields.push({ label: 'Business Type', value: BIZ_LABELS[answers.business_type] || answers.business_type });
  }

  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--base-secondary)',
        borderRight: '1px solid var(--outline-tertiary)',
        borderRadius: '6px 0 0 6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.05)',
        overflow: 'hidden',
        transition: 'flex 0.8s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.8s ease',
        animation: 'panelReveal 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--outline-tertiary)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: 'var(--color-white)',
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: '16px' }}>
          {view === 'profiles' && '📄'}
          {view === 'object_preview' && (OBJECT_LABELS[currentObjectKey || '']?.emoji || '📋')}
          {view === 'today' && '☀️'}
        </span>
        <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '15px', color: 'var(--content-primary)' }}>
          {view === 'profiles' && 'Onboarding Context'}
          {view === 'object_preview' && `${OBJECT_LABELS[currentObjectKey || '']?.label || 'Object'} Preview`}
          {view === 'today' && 'Today'}
        </span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {view === 'profiles' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* User.md */}
            <div
              style={{
                backgroundColor: 'var(--color-white)',
                border: '1px solid var(--outline-tertiary)',
                borderRadius: '8px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '8px 12px',
                  borderBottom: '1px solid var(--outline-tertiary)',
                  backgroundColor: 'var(--surface-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span style={{ fontSize: '13px' }}>📄</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: '12px', color: 'var(--content-primary)' }}>User.md</span>
              </div>
              <div
                style={{
                  padding: '12px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  lineHeight: '20px',
                  color: 'var(--content-primary)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {userFields.length === 0 ? (
                  <div style={{ color: 'var(--content-tertiary)', fontStyle: 'italic' }}>Waiting for answers...</div>
                ) : (
                  userFields.map((f) => (
                    <div key={f.label} style={{ animation: 'fadeIn 0.3s ease-out' }}>
                      <span style={{ color: 'var(--content-tertiary)' }}>{f.label}:</span>{' '}
                      <span style={{ color: 'var(--color-ocean-60)', fontWeight: 500 }}>{f.value}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Company.md */}
            {(websiteResearch || answers.website || answers.industry) && (
              <div
                style={{
                  backgroundColor: 'var(--color-white)',
                  border: '1px solid var(--outline-tertiary)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  animation: 'fadeIn 0.3s ease-out',
                }}
              >
                <div
                  style={{
                    padding: '8px 12px',
                    borderBottom: '1px solid var(--outline-tertiary)',
                    backgroundColor: 'var(--surface-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span style={{ fontSize: '13px' }}>🏢</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: '12px', color: 'var(--content-primary)' }}>Company.md</span>
                </div>
                <div
                  style={{
                    padding: '12px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    lineHeight: '20px',
                    color: 'var(--content-primary)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {companyFields.map((f) => (
                    <div key={f.label} style={{ animation: 'fadeIn 0.3s ease-out' }}>
                      <span style={{ color: 'var(--content-tertiary)' }}>{f.label}:</span>{' '}
                      <span style={{ color: 'var(--color-ocean-60)', fontWeight: 500 }}>{f.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'object_preview' && currentObjectKey && OBJECT_SAMPLE_RECORDS[currentObjectKey] && (() => {
          const record = OBJECT_SAMPLE_RECORDS[currentObjectKey];
          const standardFields = record.fields.filter(f => !f.isCustom);
          const customFields = record.fields.filter(f => f.isCustom);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', animation: 'fadeIn 0.3s ease-out' }}>
              <div style={{ fontSize: '12px', color: 'var(--content-tertiary)', lineHeight: '18px' }}>
                Sample record showing how your {OBJECT_LABELS[currentObjectKey]?.label.toLowerCase()} will look with real data.
              </div>
              <div
                style={{
                  backgroundColor: 'var(--color-white)',
                  border: '1px solid var(--outline-tertiary)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '12px 14px',
                    borderBottom: '1px solid var(--outline-tertiary)',
                    backgroundColor: 'var(--surface-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span style={{ fontSize: '16px' }}>{OBJECT_LABELS[currentObjectKey]?.emoji}</span>
                  <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '14px', color: 'var(--content-primary)' }}>
                    {record.name}
                  </span>
                </div>
                <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '0' }}>
                  {standardFields.map((f) => (
                    <div key={f.label} style={{ display: 'flex', padding: '6px 0', borderBottom: '1px solid var(--outline-tertiary)' }}>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-tertiary)', width: '140px', flexShrink: 0 }}>
                        {f.label}
                      </span>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-primary)', fontWeight: 500 }}>
                        {f.value}
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ padding: '4px 14px 14px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 0 4px' }}>
                    <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--content-tertiary)' }}>
                      Custom Fields
                    </span>
                    <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '9px', textTransform: 'uppercase', backgroundColor: 'rgba(232,168,32,0.15)', color: 'var(--color-sunflower-60)', padding: '1px 5px', borderRadius: '3px' }}>
                      Personalized
                    </span>
                  </div>
                  {customFields.map((f) => (
                    <div key={f.label} style={{ display: 'flex', padding: '6px 0', borderBottom: '1px solid var(--outline-tertiary)' }}>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--color-sunflower-60)', width: '140px', flexShrink: 0 }}>
                        {f.label}
                      </span>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-primary)', fontWeight: 500 }}>
                        {f.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {view === 'today' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease-out' }}>
            {!todayCards?.agenda && !todayCards?.calls && (
              <>
                <div
                  style={{
                    border: '1px solid var(--outline-tertiary)',
                    borderRadius: '12px',
                    padding: '20px',
                    backgroundColor: 'var(--surface-primary)',
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '15px', color: 'var(--content-primary)', marginBottom: '8px' }}>
                    Welcome to Today
                  </div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-secondary)', lineHeight: '20px' }}>
                    Your one-stop destination for everything that needs your attention — upcoming meetings, new activity, and action items all in one place.
                  </div>
                </div>

                <div
                  style={{
                    border: '1px solid var(--outline-tertiary)',
                    borderRadius: '12px',
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(0,122,90,0.04) 0%, rgba(18,100,163,0.04) 100%)',
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '15px', color: 'var(--content-primary)', marginBottom: '8px' }}>
                    🚀 Your CRM is ready!
                  </div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-secondary)', lineHeight: '20px' }}>
                    Your workspace is configured for {websiteResearch?.industry ? (websiteResearch.industry.charAt(0).toUpperCase() + websiteResearch.industry.slice(1)) : 'Technology'}. Connect your calendar and email to start populating your pipeline.
                  </div>
                </div>
              </>
            )}

            {todayCards?.agenda && (
              <div style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--outline-tertiary)', borderRadius: '10px', overflow: 'hidden', animation: 'fadeIn 0.3s ease-out' }}>
                <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--outline-tertiary)', backgroundColor: 'var(--surface-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px' }}>📅</span>
                  <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '13px', color: 'var(--content-primary)' }}>Today's Agenda</span>
                  <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '11px', backgroundColor: 'rgba(18,100,163,0.1)', color: 'var(--color-ocean-60)', padding: '2px 7px', borderRadius: '10px' }}>
                    {FAKE_MEETINGS.length} meetings
                  </span>
                </div>
                {FAKE_MEETINGS.map((m, i) => (
                  <AgendaItem
                    key={i}
                    time={m.time}
                    title={m.title}
                    meta={m.meta}
                    attendees={m.attendees}
                    onPrepClick={() => onMeetingPrep(i)}
                  />
                ))}
              </div>
            )}

            {todayCards?.calls && (
              <div style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--outline-tertiary)', borderRadius: '10px', overflow: 'hidden', animation: 'fadeIn 0.3s ease-out' }}>
                <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--outline-tertiary)', backgroundColor: 'var(--surface-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px' }}>🎙️</span>
                  <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '13px', color: 'var(--content-primary)' }}>Recent Calls & Next Steps</span>
                </div>
                {FAKE_CALL_SUMMARIES.map(c => (
                  <div key={c.id} style={{ padding: '12px 14px', borderBottom: '1px solid var(--outline-tertiary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '13px', color: 'var(--content-primary)' }}>{c.title}</span>
                      <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'var(--content-tertiary)' }}>{c.date}</span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-secondary)', lineHeight: '18px', marginBottom: '6px' }}>
                      {c.summary}
                    </div>
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none', marginBottom: '8px' }}>
                      {c.nextSteps.map((s, i) => (
                        <li key={i} style={{ fontSize: '12px', color: 'var(--content-primary)', padding: '2px 0 2px 14px', position: 'relative', lineHeight: '18px' }}>
                          <span style={{ position: 'absolute', left: 0, top: '8px', width: '5px', height: '5px', borderRadius: '2px', backgroundColor: 'var(--color-jade-60)' }} />
                          {s}
                        </li>
                      ))}
                    </ul>
                    <Button size="sm" variant="secondary" onClick={() => onRecommendUpdates(c.id)}>
                      📝 Recommend Updates
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
