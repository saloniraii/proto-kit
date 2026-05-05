import { useState } from 'react';
import { AppAvatarHeader } from '../molecules/AppAvatarHeader';
import { Icon } from '../atoms/Icon';

type Step = 'intro' | 'audience' | 'tone' | 'cadence' | 'schedule' | 'review' | 'active';

const STEPS: { id: Step; label: string }[] = [
  { id: 'audience', label: 'Audience' },
  { id: 'tone', label: 'Tone' },
  { id: 'cadence', label: 'Cadence' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'review', label: 'Review' },
];

interface WorkflowState {
  audience: string;
  tone: string;
  cadence: string;
  schedule: string;
}

export function AgentWorkflowView() {
  const [step, setStep] = useState<Step>('intro');
  const [state, setState] = useState<WorkflowState>({
    audience: '',
    tone: '',
    cadence: '',
    schedule: '',
  });

  const currentStepIndex = STEPS.findIndex(s => s.id === step);

  function select(field: keyof WorkflowState, value: string, nextStep: Step) {
    setState(prev => ({ ...prev, [field]: value }));
    setStep(nextStep);
  }

  return (
    <div style={{
      backgroundColor: 'var(--color-white)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      width: '100%',
      borderTopRightRadius: '6px',
      borderBottomRightRadius: '6px',
      boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
      position: 'relative',
      isolation: 'isolate',
      overflowY: 'auto',
    }}>
      <div style={{ maxWidth: '640px', width: '100%', margin: '0 auto', padding: '48px 24px' }}>
        {/* Header */}
        <AppAvatarHeader
          avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
          name="Sales Agent"
          subtitle="Set up a re-engagement workflow"
          showNewBadge
        />

        {/* Progress bar */}
        {step !== 'intro' && step !== 'active' && (
          <div style={{ marginTop: '24px', marginBottom: '32px' }}>
            <StepProgress steps={STEPS} currentIndex={currentStepIndex} />
          </div>
        )}

        {/* Step content */}
        <div style={{ marginTop: step === 'intro' ? '32px' : '0', animation: 'fadeIn 0.3s ease-out' }} key={step}>
          {step === 'intro' && (
            <IntroStep onStart={() => setStep('audience')} />
          )}
          {step === 'audience' && (
            <AudienceStep onSelect={(v) => select('audience', v, 'tone')} />
          )}
          {step === 'tone' && (
            <ToneStep onSelect={(v) => select('tone', v, 'cadence')} onBack={() => setStep('audience')} />
          )}
          {step === 'cadence' && (
            <CadenceStep onSelect={(v) => select('cadence', v, 'schedule')} onBack={() => setStep('tone')} />
          )}
          {step === 'schedule' && (
            <ScheduleStep onSelect={(v) => select('schedule', v, 'review')} onBack={() => setStep('cadence')} />
          )}
          {step === 'review' && (
            <ReviewStep state={state} onActivate={() => setStep('active')} onBack={() => setStep('schedule')} onEdit={(s: Step) => setStep(s)} />
          )}
          {step === 'active' && (
            <ActiveStep state={state} />
          )}
        </div>
      </div>
    </div>
  );
}

function StepProgress({ steps, currentIndex }: { steps: { id: string; label: string }[]; currentIndex: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
      {steps.map((s, i) => (
        <div key={s.id} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: i < currentIndex ? 'var(--color-jade-60)' : i === currentIndex ? 'var(--color-ocean-50)' : 'var(--color-gray-20)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'background-color 0.2s',
            }}>
              {i < currentIndex ? (
                <Icon name="workflow" size={14} color="white" />
              ) : (
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'white' }}>{i + 1}</span>
              )}
            </div>
            <span style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '12px',
              fontWeight: i === currentIndex ? 700 : 400,
              color: i <= currentIndex ? 'var(--content-primary)' : 'var(--content-tertiary)',
              whiteSpace: 'nowrap',
            }}>
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{
              flex: 1,
              height: '2px',
              backgroundColor: i < currentIndex ? 'var(--color-jade-60)' : 'var(--color-gray-20)',
              margin: '0 8px',
              borderRadius: '1px',
              transition: 'background-color 0.2s',
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

function IntroStep({ onStart }: { onStart: () => void }) {
  return (
    <div>
      <div style={{
        padding: '20px',
        backgroundColor: 'var(--surface-primary)',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '12px',
        marginBottom: '20px',
      }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', lineHeight: '22px', color: 'var(--content-primary)', margin: '0 0 12px' }}>
          <strong>47 leads</strong> haven't been touched in 60+ days. I can set up a re-engagement workflow to reach out automatically.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <BulletPoint text="Personalized emails — not templates" />
          <BulletPoint text="You review everything before it sends" />
          <BulletPoint text="Takes about 60 seconds to set up" />
        </div>
      </div>
      <button onClick={onStart} style={primaryButtonStyle}>
        Set up workflow
      </button>
    </div>
  );
}

function AudienceStep({ onSelect }: { onSelect: (v: string) => void }) {
  return (
    <div>
      <StepHeader title="Who should the agent reach out to?" subtitle="Pick which leads to include in this workflow." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <OptionCard
          title="All 47 dormant leads"
          description="Everyone untouched for 60+ days"
          icon="user"
          iconColor="var(--color-paprika-60)"
          onClick={() => onSelect('all-dormant')}
        />
        <OptionCard
          title="Unresponsive only"
          description="Leads who haven't replied to recent outreach (23 leads)"
          icon="dm"
          iconColor="var(--color-ocean-60)"
          onClick={() => onSelect('unresponsive')}
        />
        <OptionCard
          title="High-value prospects"
          description="Top 10 by deal size potential"
          icon="star"
          iconColor="var(--color-sunflower-60)"
          onClick={() => onSelect('high-value')}
        />
      </div>
    </div>
  );
}

function ToneStep({ onSelect, onBack }: { onSelect: (v: string) => void; onBack: () => void }) {
  return (
    <div>
      <StepHeader title="What tone should the emails have?" subtitle="Each email is written fresh — here's an example of each style." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <OptionCard
          title="Casual and friendly"
          description={`"Hey Tom, I came across Acme Corp and thought it might be worth a quick chat..."`}
          icon="emoji"
          iconColor="var(--color-sunflower-60)"
          onClick={() => onSelect('casual')}
        />
        <OptionCard
          title="Polished and professional"
          description={`"Dear Tom, I wanted to reach out regarding a solution that may complement your infrastructure..."`}
          icon="document"
          iconColor="var(--color-ocean-60)"
          onClick={() => onSelect('professional')}
        />
        <OptionCard
          title="Short and direct"
          description={`"Tom — quick thought on Acme Corp. 15 min this week?"`}
          icon="send"
          iconColor="var(--color-jade-60)"
          onClick={() => onSelect('direct')}
        />
      </div>
      <BackButton onClick={onBack} />
    </div>
  );
}

function CadenceStep({ onSelect, onBack }: { onSelect: (v: string) => void; onBack: () => void }) {
  return (
    <div>
      <StepHeader title="How persistent should follow-ups be?" subtitle="If a lead doesn't reply, how many times should the agent try?" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <OptionCard
          title="Light touch"
          description="1 follow-up after 7 days. Gentle and low-pressure."
          icon="bell"
          iconColor="var(--color-lagoon-60)"
          onClick={() => onSelect('light')}
        />
        <OptionCard
          title="Standard"
          description="3 follow-ups over 10 days. Good balance of persistence."
          icon="workflow"
          iconColor="var(--color-ocean-60)"
          recommended
          onClick={() => onSelect('standard')}
        />
        <OptionCard
          title="Aggressive"
          description="5 follow-ups over 14 days. Maximum engagement attempts."
          icon="send"
          iconColor="var(--color-paprika-60)"
          onClick={() => onSelect('aggressive')}
        />
      </div>
      <BackButton onClick={onBack} />
    </div>
  );
}

function ScheduleStep({ onSelect, onBack }: { onSelect: (v: string) => void; onBack: () => void }) {
  return (
    <div>
      <StepHeader title="When should emails send?" subtitle="Choose sending window and what happens when someone replies." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
        <OptionCard
          title="Mornings only (8–11 AM)"
          description="Higher open rates. Sends in each lead's timezone."
          icon="calendar"
          iconColor="var(--color-sunflower-60)"
          onClick={() => onSelect('mornings')}
        />
        <OptionCard
          title="Business hours (8 AM–5 PM)"
          description="Full-day window. Sends in each lead's timezone."
          icon="clock"
          iconColor="var(--color-ocean-60)"
          onClick={() => onSelect('business-hours')}
        />
      </div>

      <div style={{ borderTop: '1px solid var(--outline-tertiary)', paddingTop: '16px', marginTop: '8px' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: 600, color: 'var(--content-primary)', margin: '0 0 10px' }}>
          When someone replies "yes" to a meeting:
        </p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <SmallOption label="Auto-book from calendar" active onClick={() => {}} />
          <SmallOption label="Notify me to schedule" onClick={() => {}} />
        </div>
      </div>
      <BackButton onClick={onBack} />
    </div>
  );
}

function ReviewStep({ state, onActivate, onBack, onEdit }: { state: WorkflowState; onActivate: () => void; onBack: () => void; onEdit: (s: Step) => void }) {
  const [previewIndex, setPreviewIndex] = useState(0);

  const audienceLabel = state.audience === 'all-dormant' ? 'All 47 dormant leads' : state.audience === 'unresponsive' ? 'Unresponsive only (23)' : 'High-value prospects (10)';
  const toneLabel = state.tone === 'casual' ? 'Casual and friendly' : state.tone === 'professional' ? 'Polished and professional' : 'Short and direct';
  const cadenceLabel = state.cadence === 'light' ? 'Light (1 follow-up / 7 days)' : state.cadence === 'standard' ? 'Standard (3 / 10 days)' : 'Aggressive (5 / 14 days)';
  const scheduleLabel = state.schedule === 'mornings' ? 'Mornings only (8–11 AM)' : 'Business hours (8 AM–5 PM)';

  const previews = getEmailPreviews(state.tone);

  return (
    <div>
      <StepHeader title="Preview & activate" subtitle="Here's what the agent will send. Each email is uniquely written per recipient." />

      {/* Email preview card */}
      <div style={{
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '12px',
        overflow: 'hidden',
        marginBottom: '16px',
        animation: 'fadeIn 0.3s ease-out',
      }}>
        <div style={{
          padding: '10px 16px',
          backgroundColor: 'var(--surface-primary)',
          borderBottom: '1px solid var(--outline-tertiary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Sample email — personalized for each lead
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => setPreviewIndex(Math.max(0, previewIndex - 1))}
              disabled={previewIndex === 0}
              style={{ background: 'none', border: 'none', cursor: previewIndex === 0 ? 'default' : 'pointer', opacity: previewIndex === 0 ? 0.3 : 1, padding: '2px' }}
            >
              <Icon name="arrow-left" size={14} color="var(--content-secondary)" />
            </button>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 600, color: 'var(--content-secondary)' }}>
              {previewIndex + 1} of {previews.length}
            </span>
            <button
              onClick={() => setPreviewIndex(Math.min(previews.length - 1, previewIndex + 1))}
              disabled={previewIndex === previews.length - 1}
              style={{ background: 'none', border: 'none', cursor: previewIndex === previews.length - 1 ? 'default' : 'pointer', opacity: previewIndex === previews.length - 1 ? 0.3 : 1, padding: '2px' }}
            >
              <Icon name="caret-right" size={14} color="var(--content-secondary)" />
            </button>
          </div>
        </div>

        <div style={{ padding: '16px' }} key={previewIndex}>
          <div style={{ marginBottom: '12px' }}>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', margin: '0 0 2px' }}>To: {previews[previewIndex].to}</p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: 600, color: 'var(--content-primary)', margin: 0 }}>
              {previews[previewIndex].subject}
            </p>
          </div>
          <div style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            lineHeight: '20px',
            color: 'var(--content-primary)',
            whiteSpace: 'pre-line',
          }}>
            {previews[previewIndex].body}
          </div>
          <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--outline-tertiary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-jade-60)' }} />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>
                Written using {previews[previewIndex].context}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Settings summary — compact */}
      <div style={{ border: '1px solid var(--outline-tertiary)', borderRadius: '10px', overflow: 'hidden', marginBottom: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
          <CompactSettingCell label="Audience" value={audienceLabel} onClick={() => onEdit('audience')} />
          <CompactSettingCell label="Tone" value={toneLabel} onClick={() => onEdit('tone')} borderLeft />
          <CompactSettingCell label="Cadence" value={cadenceLabel} onClick={() => onEdit('cadence')} borderTop />
          <CompactSettingCell label="Schedule" value={scheduleLabel} onClick={() => onEdit('schedule')} borderLeft borderTop />
        </div>
      </div>

      {/* Trust messaging */}
      <div style={{
        padding: '12px 14px',
        backgroundColor: 'var(--color-ocean-5, #f0f7ff)',
        border: '1px solid var(--color-ocean-20, #cce3ff)',
        borderRadius: '8px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
      }}>
        <Icon name="workflow" size={16} color="var(--color-ocean-50)" />
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', lineHeight: '17px', color: 'var(--color-ocean-70, #1a4d80)' }}>
          <p style={{ margin: '0 0 4px', fontWeight: 600 }}>Nothing sends without your OK</p>
          <p style={{ margin: 0 }}>You'll get a notification before each batch goes out. You can pause, edit, or cancel anytime.</p>
        </div>
      </div>

      <button onClick={onActivate} style={primaryButtonStyle}>
        Activate workflow
      </button>
      <button onClick={onBack} style={{
        fontFamily: 'var(--font-sans)',
        fontSize: '13px',
        fontWeight: 500,
        color: 'var(--content-secondary)',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '12px 0',
        width: '100%',
        textAlign: 'center',
      }}>
        Make more changes
      </button>
    </div>
  );
}

function ActiveStep({ state }: { state: WorkflowState }) {
  const count = state.audience === 'all-dormant' ? 47 : state.audience === 'unresponsive' ? 23 : 10;

  return (
    <div>
      {/* Success banner */}
      <div style={{
        padding: '16px 20px',
        backgroundColor: 'var(--color-jade-5)',
        border: '1px solid var(--color-jade-30)',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '24px',
        animation: 'fadeIn 0.4s ease-out',
      }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-jade-60)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon name="workflow" size={18} color="white" />
        </div>
        <div>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 700, color: 'var(--color-jade-70)', margin: 0 }}>Workflow active</p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--color-jade-60)', margin: '2px 0 0' }}>Reaching out to {count} leads over the next 5 days</p>
        </div>
      </div>

      {/* Activity monitor */}
      <div style={{ border: '1px solid var(--outline-tertiary)', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--outline-tertiary)', backgroundColor: 'var(--surface-primary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '13px', color: 'var(--content-primary)' }}>Sending schedule</span>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, backgroundColor: 'var(--color-jade-60)', color: 'white', padding: '2px 8px', borderRadius: '4px' }}>Live</span>
        </div>
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <StatCard value={`0 / ${count}`} label="Sent" />
            <StatCard value="—" label="Opened" />
            <StatCard value="—" label="Replied" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <ScheduleRow day="Today" detail={`${Math.ceil(count / 5)} emails queued`} active />
            <ScheduleRow day="Tomorrow" detail={`${Math.ceil(count / 5)} emails`} />
            <ScheduleRow day="Wed" detail={`${Math.ceil(count / 5)} emails`} />
            <ScheduleRow day="Thu" detail={`${Math.ceil(count / 5)} emails`} />
            <ScheduleRow day="Fri" detail={`${count - Math.ceil(count / 5) * 4} emails`} />
          </div>
        </div>
      </div>

      {/* Notifications section */}
      <div style={{ marginTop: '16px', padding: '14px 16px', border: '1px solid var(--outline-tertiary)', borderRadius: '12px' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 700, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 10px' }}>I'll notify you when</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <NotifyRow text="Someone replies warmly" />
          <NotifyRow text="A meeting gets booked" />
          <NotifyRow text="Someone opts out" />
        </div>
      </div>
    </div>
  );
}

// ─── Email Preview Data ──────────────────────────────────────────────────────

function getEmailPreviews(tone: string) {
  if (tone === 'casual') return [
    {
      to: 'Tom Chen (VP Ops, Acme Corp)',
      subject: 'Quick thought on your ops workflow',
      body: `Hey Tom,\n\nI came across Acme Corp's recent expansion and thought it might be worth a quick chat. I noticed you've been scaling your ops team — we've helped similar-sized teams cut their manual processes by about 40%.\n\nWould you be open to a 15-minute call this week? No pressure either way.\n\nBest,\nCarmen`,
      context: "Tom's LinkedIn role, Acme Corp's recent hiring activity, and previous email history",
    },
    {
      to: 'Sarah Kim (Director of Sales, Bolt Inc)',
      subject: 'Saw your team is hiring — quick idea',
      body: `Hey Sarah,\n\nNoticed Bolt is growing the sales team — congrats! When we were at a similar stage, pipeline visibility became the #1 bottleneck.\n\nI've got a quick take on what other teams your size are doing differently. Interested in a 10-min swap?\n\nCheers,\nCarmen`,
      context: "Bolt Inc's job postings, Sarah's sales leadership background, and deal-size data",
    },
    {
      to: 'Marcus Rivera (CEO, FlowState)',
      subject: 'FlowState + us = less busywork for your team',
      body: `Hey Marcus,\n\nBeen following FlowState since your Series A — love what you're building. I think we could take a bunch of the repetitive ops work off your plate so your team stays focused on the product.\n\nGot 15 minutes later this week?\n\nCarmen`,
      context: "FlowState's funding history, Marcus's founder background, and company size",
    },
  ];
  if (tone === 'professional') return [
    {
      to: 'Tom Chen (VP Ops, Acme Corp)',
      subject: 'Operational efficiency for your growing team',
      body: `Dear Tom,\n\nI wanted to reach out regarding a solution that may complement Acme Corp's infrastructure as you scale your operations team. Organizations at your stage often find that manual processes become the primary bottleneck to growth.\n\nWe've partnered with teams in similar positions to reduce operational overhead by 40% within the first quarter.\n\nWould you have 15 minutes this week for a brief discussion?\n\nBest regards,\nCarmen Vega`,
      context: "Tom's VP Operations title, Acme Corp's team growth data, and industry benchmarks",
    },
    {
      to: 'Sarah Kim (Director of Sales, Bolt Inc)',
      subject: 'Pipeline visibility at scale — a proven approach',
      body: `Dear Sarah,\n\nAs Bolt's sales organization expands, maintaining pipeline visibility across a growing team is often the first challenge that emerges. I'd welcome the opportunity to share how similar organizations have addressed this.\n\nWould a 15-minute conversation be possible this week?\n\nBest regards,\nCarmen Vega`,
      context: "Bolt Inc's growth trajectory, Sarah's leadership tenure, and sales team size",
    },
    {
      to: 'Marcus Rivera (CEO, FlowState)',
      subject: "Supporting FlowState’s operational growth",
      body: `Dear Marcus,\n\nCongratulations on FlowState's continued growth. As your organization scales post-Series A, I believe we can help ensure your team remains focused on core product development rather than operational overhead.\n\nI'd value 15 minutes of your time to discuss how we might support your objectives.\n\nBest regards,\nCarmen Vega`,
      context: "FlowState's funding milestones, company headcount, and product-market fit indicators",
    },
  ];
  return [
    {
      to: 'Tom Chen (VP Ops, Acme Corp)',
      subject: 'Quick ops question',
      body: `Tom —\n\nAcme's scaling fast. Most ops teams at your size hit a wall around manual processes.\n\nWe fix that. 15 min this week?\n\n— Carmen`,
      context: "Tom's role, Acme Corp's growth stage, and ops team size",
    },
    {
      to: 'Sarah Kim (Director of Sales, Bolt Inc)',
      subject: 'Pipeline at scale',
      body: `Sarah —\n\nGrowing sales team = pipeline blind spots. We've helped teams like Bolt stay ahead of it.\n\n10 min to compare notes?\n\n— Carmen`,
      context: "Bolt's hiring activity, Sarah's sales org size, and recent deal volume",
    },
    {
      to: 'Marcus Rivera (CEO, FlowState)',
      subject: 'Less busywork for FlowState',
      body: `Marcus —\n\nPost Series A = more ops overhead. We take that off your plate so you can ship.\n\n15 min?\n\n— Carmen`,
      context: "FlowState's funding stage, headcount, and product focus",
    },
  ];
}

function CompactSettingCell({ label, value, onClick, borderLeft, borderTop }: {
  label: string;
  value: string;
  onClick: () => void;
  borderLeft?: boolean;
  borderTop?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: '10px 12px',
        cursor: 'pointer',
        borderLeft: borderLeft ? '1px solid var(--outline-tertiary)' : 'none',
        borderTop: borderTop ? '1px solid var(--outline-tertiary)' : 'none',
        transition: 'background-color 0.1s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
    >
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 600, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.4px', margin: '0 0 2px' }}>{label}</p>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-primary)', margin: 0, lineHeight: '16px' }}>{value}</p>
    </div>
  );
}

// ─── Shared UI Components ────────────────────────────────────────────────────

function StepHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: 700, color: 'var(--content-primary)', margin: '0 0 4px' }}>{title}</h2>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-secondary)', margin: 0 }}>{subtitle}</p>
    </div>
  );
}

function OptionCard({ title, description, icon, iconColor, recommended, onClick }: {
  title: string;
  description: string;
  icon: 'user' | 'dm' | 'star' | 'emoji' | 'document' | 'send' | 'bell' | 'workflow' | 'calendar' | 'clock';
  iconColor: string;
  recommended?: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: '14px 16px',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        transition: 'all 0.15s ease',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-ocean-50)';
        e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--outline-tertiary)';
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: iconColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: 0.9 }}>
        <Icon name={icon} size={16} color="white" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600, color: 'var(--content-primary)', margin: 0 }}>{title}</p>
          {recommended && <span style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 700, backgroundColor: 'var(--color-ocean-50)', color: 'white', padding: '1px 6px', borderRadius: '3px' }}>Recommended</span>}
        </div>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-secondary)', margin: '2px 0 0', lineHeight: '18px' }}>{description}</p>
      </div>
      <div style={{ flexShrink: 0, alignSelf: 'center' }}>
        <Icon name="caret-right" size={16} color="var(--content-tertiary)" />
      </div>
    </div>
  );
}

function SmallOption({ label, active, onClick }: { label: string; active?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      fontFamily: 'var(--font-sans)',
      fontSize: '12px',
      fontWeight: 500,
      padding: '6px 12px',
      borderRadius: '6px',
      border: active ? '1.5px solid var(--color-ocean-50)' : '1px solid var(--outline-tertiary)',
      backgroundColor: active ? 'var(--color-ocean-5, #f0f7ff)' : 'transparent',
      color: active ? 'var(--color-ocean-60)' : 'var(--content-primary)',
      cursor: 'pointer',
    }}>
      {label}
    </button>
  );
}

function ReviewRow({ label, value, onClick, last }: { label: string; value: string; onClick: () => void; last?: boolean }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px',
        borderBottom: last ? 'none' : '1px solid var(--outline-tertiary)',
        cursor: 'pointer',
        transition: 'background-color 0.1s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
    >
      <div>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 600, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>{label}</p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-primary)', margin: '2px 0 0' }}>{value}</p>
      </div>
      <Icon name="edit" size={16} color="var(--content-tertiary)" />
    </div>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      fontFamily: 'var(--font-sans)',
      fontSize: '13px',
      fontWeight: 500,
      color: 'var(--content-secondary)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      padding: '12px 0',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    }}>
      <Icon name="arrow-left" size={14} color="var(--content-secondary)" />
      Back
    </button>
  );
}

function BulletPoint({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-jade-60)', flexShrink: 0 }} />
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-primary)' }}>{text}</span>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ backgroundColor: 'var(--surface-primary)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: 700, color: 'var(--content-primary)', margin: 0 }}>{value}</p>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', margin: '2px 0 0' }}>{label}</p>
    </div>
  );
}

function ScheduleRow({ day, detail, active }: { day: string; detail: string; active?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: active ? 'var(--color-ocean-50)' : 'var(--outline-tertiary)', flexShrink: 0 }} />
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: active ? 600 : 400, color: active ? 'var(--color-ocean-60)' : 'var(--content-primary)' }}>{day}</span>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-tertiary)' }}>{detail}</span>
    </div>
  );
}

function NotifyRow({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <Icon name="bell" size={14} color="var(--content-tertiary)" />
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-primary)' }}>{text}</span>
    </div>
  );
}

const primaryButtonStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '14px',
  fontWeight: 600,
  color: 'white',
  backgroundColor: 'var(--color-ocean-50)',
  border: 'none',
  borderRadius: '8px',
  padding: '10px 20px',
  cursor: 'pointer',
  width: '100%',
  transition: 'background-color 0.15s',
};
