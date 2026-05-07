import { Button } from '../atoms/Button';

interface StarterPageProps {
  onGetStarted: () => void;
}

export function StarterPage({ onGetStarted }: StarterPageProps) {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#ffffff', fontFamily: 'var(--font-sans)' }}>
      {/* Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 48px', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M10.05 4.2c.9-.95 2.15-1.55 3.55-1.55 1.7 0 3.2.88 4.07 2.2a5.2 5.2 0 0 1 2.08-.43c2.9 0 5.25 2.38 5.25 5.3 0 2.93-2.35 5.3-5.25 5.3-.32 0-.63-.03-.93-.08a4.14 4.14 0 0 1-3.62 2.14c-.6 0-1.17-.13-1.68-.36a4.7 4.7 0 0 1-4.22 2.63 4.7 4.7 0 0 1-4.44-3.18 4.04 4.04 0 0 1-.76.07c-2.27 0-4.1-1.86-4.1-4.15 0-1.58.88-2.95 2.17-3.64A4.88 4.88 0 0 1 6.56 4.3c1.35 0 2.58.56 3.49 1.45" fill="#00A1E0"/>
          </svg>
          <span style={{ fontWeight: 900, fontSize: '20px', color: '#1d1c1d' }}>Slack CRM</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <a href="#features" style={{ fontSize: '14px', color: '#616061', textDecoration: 'none', fontWeight: 500 }}>Features</a>
          <a href="#pricing" style={{ fontSize: '14px', color: '#616061', textDecoration: 'none', fontWeight: 500 }}>Pricing</a>
          <button
            onClick={onGetStarted}
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: '14px',
              color: '#ffffff',
              backgroundColor: '#611f69',
              border: 'none',
              borderRadius: '6px',
              padding: '10px 20px',
              cursor: 'pointer',
            }}
          >
            Get Started Free
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: '80px 48px 60px', textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '56px', fontWeight: 900, lineHeight: 1.1, color: '#1d1c1d', margin: '0 0 20px' }}>
          Your AI native CRM,<br />right where you already work
        </h1>
        <p style={{ fontSize: '20px', lineHeight: 1.6, color: '#616061', margin: '0 0 36px', maxWidth: '640px', marginLeft: 'auto', marginRight: 'auto' }}>
          Slack CRM brings your pipeline, contacts, and deals into the conversations where decisions happen. No tab switching. No data entry. Just close deals faster.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            onClick={onGetStarted}
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: '16px',
              color: '#ffffff',
              backgroundColor: '#611f69',
              border: 'none',
              borderRadius: '8px',
              padding: '14px 32px',
              cursor: 'pointer',
            }}
          >
            Get Started — It's Free
          </button>
          <button
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: '16px',
              color: '#611f69',
              backgroundColor: 'transparent',
              border: '2px solid #611f69',
              borderRadius: '8px',
              padding: '14px 32px',
              cursor: 'pointer',
            }}
          >
            Watch Demo
          </button>
        </div>
      </section>

      {/* Product Visual */}
      <section style={{ padding: '0 48px 80px', maxWidth: '1100px', margin: '0 auto' }}>
        <div
          style={{
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 24px 80px rgba(0,0,0,0.12), 0 4px 20px rgba(0,0,0,0.06)',
            border: '1px solid #e8e8e8',
            position: 'relative',
            cursor: 'pointer',
          }}
          onClick={onGetStarted}
        >
          <img
            src="/pages/a-rice/slackcrm-hg/images/hero.png"
            alt="Slack CRM — Today view with meetings, call summaries, and recommended CRM updates"
            style={{ width: '100%', display: 'block' }}
          />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.35)' }}>
            <div style={{ textAlign: 'center', color: '#ffffff' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', backdropFilter: 'blur(4px)' }}>
                <span style={{ fontSize: '28px', marginLeft: '4px' }}>▶</span>
              </div>
              <div style={{ fontSize: '18px', fontWeight: 700 }}>Try the Interactive Demo</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '80px 48px', backgroundColor: '#faf9f7' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '40px', fontWeight: 900, color: '#1d1c1d', textAlign: 'center', margin: '0 0 12px' }}>
            Everything you need to sell, built into Slack
          </h2>
          <p style={{ fontSize: '18px', color: '#616061', textAlign: 'center', margin: '0 0 60px' }}>
            Set up in 60 seconds. No spreadsheets. No complex admin.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px' }}>
            <FeatureCard
              icon="🤖"
              title="AI Setup Assistant"
              description="Answer 5 questions and get a fully personalized CRM — objects, fields, and workflows tailored to your business."
            />
            <FeatureCard
              icon="📅"
              title="Meetings & Transcription"
              description="Calendar syncs automatically. Calls are transcribed. Next steps land in your pipeline without lifting a finger."
            />
            <FeatureCard
              icon="📝"
              title="Auto Record Updates"
              description="After every call, Slack CRM suggests field updates. One click to approve — your CRM stays current."
            />
            <FeatureCard
              icon="📋"
              title="Meeting Prep"
              description="Before every call, get attendee context, deal history, and talking points. Walk in prepared, every time."
            />
            <FeatureCard
              icon="👥"
              title="Team Collaboration"
              description="Share deals in channels. Loop in teammates with @mentions. Collaborate on accounts without leaving Slack."
            />
            <FeatureCard
              icon="☀️"
              title="Today View"
              description="One screen with your agenda, recent calls, and action items. Know exactly what needs attention right now."
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" style={{ padding: '80px 48px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '40px', fontWeight: 900, color: '#1d1c1d', textAlign: 'center', margin: '0 0 12px' }}>
            Simple pricing
          </h2>
          <p style={{ fontSize: '18px', color: '#616061', textAlign: 'center', margin: '0 0 48px' }}>
            Start free, upgrade when you're ready.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
            <PricingCard
              name="Free"
              price="$0"
              period="/user/month"
              description="For individuals getting started"
              features={['Up to 100 contacts', '1 pipeline', 'Meeting sync', 'AI setup assistant', '30-day call history']}
              cta="Get Started Free"
              onCta={onGetStarted}
              highlighted={false}
            />
            <PricingCard
              name="Starter"
              price="$25"
              period="/user/month"
              description="For growing sales teams"
              features={['Unlimited contacts', '5 pipelines', 'Meeting transcription', 'Auto record updates', 'Meeting prep briefs', 'Team channels', 'Priority support']}
              cta="Start Free Trial"
              onCta={onGetStarted}
              highlighted={true}
            />
            <PricingCard
              name="Pro"
              price="$75"
              period="/user/month"
              description="For scaling organizations"
              features={['Everything in Starter', 'Custom objects & fields', 'Advanced reporting', 'API access', 'SSO & audit logs', 'Dedicated CSM', 'Custom integrations']}
              cta="Contact Sales"
              onCta={() => {}}
              highlighted={false}
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 48px', backgroundColor: '#4a154b', textAlign: 'center' }}>
        <h2 style={{ fontSize: '36px', fontWeight: 900, color: '#ffffff', margin: '0 0 16px' }}>
          Ready to sell smarter?
        </h2>
        <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.7)', margin: '0 0 32px' }}>
          Set up your CRM in under a minute. No credit card required.
        </p>
        <button
          onClick={onGetStarted}
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '16px',
            color: '#4a154b',
            backgroundColor: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '14px 36px',
            cursor: 'pointer',
          }}
        >
          Get Started — It's Free
        </button>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px 48px', borderTop: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M10.05 4.2c.9-.95 2.15-1.55 3.55-1.55 1.7 0 3.2.88 4.07 2.2a5.2 5.2 0 0 1 2.08-.43c2.9 0 5.25 2.38 5.25 5.3 0 2.93-2.35 5.3-5.25 5.3-.32 0-.63-.03-.93-.08a4.14 4.14 0 0 1-3.62 2.14c-.6 0-1.17-.13-1.68-.36a4.7 4.7 0 0 1-4.22 2.63 4.7 4.7 0 0 1-4.44-3.18 4.04 4.04 0 0 1-.76.07c-2.27 0-4.1-1.86-4.1-4.15 0-1.58.88-2.95 2.17-3.64A4.88 4.88 0 0 1 6.56 4.3c1.35 0 2.58.56 3.49 1.45" fill="#00A1E0"/>
          </svg>
          <span style={{ fontWeight: 700, fontSize: '14px', color: '#616061' }}>Slack CRM</span>
        </div>
        <span style={{ fontSize: '13px', color: '#999' }}>© 2026 Salesforce, Inc. All rights reserved.</span>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div style={{ padding: '28px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e8e8e8' }}>
      <span style={{ fontSize: '32px', display: 'block', marginBottom: '12px' }}>{icon}</span>
      <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#1d1c1d', margin: '0 0 8px' }}>{title}</h3>
      <p style={{ fontSize: '14px', color: '#616061', lineHeight: 1.6, margin: 0 }}>{description}</p>
    </div>
  );
}

function PricingCard({ name, price, period, description, features, cta, onCta, highlighted }: {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  onCta: () => void;
  highlighted: boolean;
}) {
  return (
    <div style={{
      padding: '32px 28px',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: highlighted ? '2px solid #611f69' : '1px solid #e8e8e8',
      position: 'relative',
      boxShadow: highlighted ? '0 8px 32px rgba(97,31,105,0.1)' : 'none',
    }}>
      {highlighted && (
        <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', borderRadius: '12px', backgroundColor: '#611f69', color: '#ffffff', fontSize: '11px', fontWeight: 700 }}>
          Most Popular
        </div>
      )}
      <div style={{ fontSize: '14px', fontWeight: 700, color: '#611f69', marginBottom: '4px' }}>{name}</div>
      <div style={{ marginBottom: '4px' }}>
        <span style={{ fontSize: '40px', fontWeight: 900, color: '#1d1c1d' }}>{price}</span>
        <span style={{ fontSize: '14px', color: '#616061' }}>{period}</span>
      </div>
      <p style={{ fontSize: '13px', color: '#616061', margin: '0 0 20px' }}>{description}</p>
      <button
        onClick={onCta}
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 700,
          fontSize: '14px',
          width: '100%',
          color: highlighted ? '#ffffff' : '#611f69',
          backgroundColor: highlighted ? '#611f69' : 'transparent',
          border: highlighted ? 'none' : '2px solid #611f69',
          borderRadius: '6px',
          padding: '10px 20px',
          cursor: 'pointer',
          marginBottom: '20px',
        }}
      >
        {cta}
      </button>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {features.map((f, i) => (
          <li key={i} style={{ fontSize: '13px', color: '#1d1c1d', padding: '6px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#007a5a', fontSize: '14px' }}>✓</span>
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
