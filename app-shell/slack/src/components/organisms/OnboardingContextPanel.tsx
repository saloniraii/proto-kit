import { ProfileDoc } from '../molecules/ProfileDoc';
import { AgendaItem } from '../molecules/AgendaItem';
import { FAKE_MEETINGS, FAKE_CALL_SUMMARIES } from '../../data/onboardingData';

export type PanelView = 'none' | 'profiles' | 'today';

interface OnboardingContextPanelProps {
  view: PanelView;
  answers: Record<string, string>;
  websiteResearch: { company: string; domain: string; description: string; industry: string; biz: string } | null;
  phase: string;
  onMeetingPrep: (index: number) => void;
}

const ROLE_LABELS: Record<string, string> = { sales_rep: 'Sales Rep', sales_manager: 'Sales Manager', support_agent: 'Support Agent', founder: 'Founder / Executive', other: 'Other' };
const BIZ_LABELS: Record<string, string> = { products: 'Physical Products', services: 'Professional Services', saas: 'SaaS / Subscriptions', mixed: 'Mixed' };
const IND_LABELS: Record<string, string> = { technology: 'Technology', financial: 'Financial Services', healthcare: 'Healthcare', manufacturing: 'Manufacturing', retail: 'Retail / E-commerce', other: 'Other' };
const SIZE_LABELS: Record<string, string> = { solo: 'Solo', small: '2–5 people', medium: '6–20 people', large: '20+ people' };
const PRIO_LABELS: Record<string, string> = { leads: 'Tracking new leads', deals: 'Closing deals faster', support: 'Supporting existing customers', all: 'All of the above' };

export function OnboardingContextPanel({ view, answers, websiteResearch, phase, onMeetingPrep }: OnboardingContextPanelProps) {
  if (view === 'none') return null;

  const profileReady = phase === 'config' || phase === 'actions' || phase === 'done';

  const userFields: { label: string; value: string; isNew?: boolean }[] = [];
  if (answers.role) userFields.push({ label: 'Role', value: ROLE_LABELS[answers.role] || answers.role });
  if (answers.priority) userFields.push({ label: 'Focus', value: PRIO_LABELS[answers.priority] || answers.priority });
  if (answers.team_size) userFields.push({ label: 'Team Size', value: SIZE_LABELS[answers.team_size] || answers.team_size });
  if (answers.existing_data) userFields.push({ label: 'Existing Data', value: answers.existing_data });

  const companyFields: { label: string; value: string; isNew?: boolean }[] = [];
  if (websiteResearch) {
    companyFields.push({ label: 'Company', value: websiteResearch.company });
    companyFields.push({ label: 'Website', value: websiteResearch.domain });
    companyFields.push({ label: 'Industry', value: IND_LABELS[websiteResearch.industry] || websiteResearch.industry });
    companyFields.push({ label: 'Business Type', value: BIZ_LABELS[websiteResearch.biz] || websiteResearch.biz });
  } else if (answers.industry) {
    companyFields.push({ label: 'Industry', value: IND_LABELS[answers.industry] || answers.industry });
    if (answers.business_type) companyFields.push({ label: 'Business Type', value: BIZ_LABELS[answers.business_type] || answers.business_type });
  }

  return (
    <div
      style={{
        width: '380px',
        flexShrink: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--base-secondary)',
        borderRight: '1px solid var(--outline-tertiary)',
        borderRadius: '6px 0 0 6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.05)',
        overflow: 'hidden',
        animation: 'fadeIn 0.5s ease-out',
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
          {view === 'profiles' ? '📝' : '☀️'}
        </span>
        <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '15px', color: 'var(--content-primary)' }}>
          {view === 'profiles' ? 'Profiles' : 'Today'}
        </span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {view === 'profiles' && (
          <>
            <div style={{ fontSize: '11px', color: 'var(--content-tertiary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--color-jade-60)', flexShrink: 0 }} />
              These profiles personalize your CRM experience
            </div>
            <ProfileDoc type="user" title="User Profile.md" fields={userFields} status={profileReady ? 'ready' : 'building'} />
            {(websiteResearch || answers.industry) && (
              <ProfileDoc type="company" title="Company Profile.md" fields={companyFields} status={profileReady ? 'ready' : 'building'} />
            )}
          </>
        )}

        {view === 'today' && (
          <>
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(0,122,90,0.06) 0%, rgba(18,100,163,0.06) 100%)',
                border: '1px solid var(--outline-tertiary)',
                borderRadius: '10px',
                padding: '14px',
              }}
            >
              <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '15px', color: 'var(--content-primary)', marginBottom: '4px' }}>
                🚀 Your CRM is ready!
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-secondary)', lineHeight: '18px' }}>
                Connect your calendar and email to start populating your pipeline.
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--outline-tertiary)', borderRadius: '10px', overflow: 'hidden' }}>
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

            <div style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--outline-tertiary)', borderRadius: '10px', overflow: 'hidden' }}>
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
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                    {c.nextSteps.map((s, i) => (
                      <li key={i} style={{ fontSize: '12px', color: 'var(--content-primary)', padding: '2px 0 2px 14px', position: 'relative', lineHeight: '18px' }}>
                        <span style={{ position: 'absolute', left: 0, top: '8px', width: '5px', height: '5px', borderRadius: '2px', backgroundColor: 'var(--color-jade-60)' }} />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
