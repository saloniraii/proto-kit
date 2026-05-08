import { Icon } from '../atoms/Icon';
import { RecommendationCard } from '../molecules/RecommendationCard';

interface TodayViewProps {
  userName?: string;
  onCreateLandingPage?: () => void;
}

export function TodayView({ userName = 'there', onCreateLandingPage }: TodayViewProps) {
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        borderTopRightRadius: '6px',
        borderBottomRightRadius: '6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          borderBottom: '1px solid var(--outline-tertiary)',
          display: 'flex',
          alignItems: 'center',
          height: '50px',
          paddingLeft: '16px',
          paddingRight: '16px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Icon name="home" size={20} color="var(--content-primary)" />
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 900,
              fontSize: '18px',
              lineHeight: '27px',
              color: 'var(--content-primary)',
              margin: 0,
            }}
          >
            Today
          </p>
        </div>
      </div>

      {/* Body */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: '48px',
          paddingBottom: '48px',
          paddingLeft: '20px',
          paddingRight: '20px',
        }}
      >
        <div
          style={{
            maxWidth: '760px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}
        >
          {/* Greeting */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 900,
                fontSize: '22px',
                lineHeight: '30px',
                color: 'var(--content-primary)',
                margin: 0,
              }}
            >
              {greeting}, {userName} 👋
            </p>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 400,
                fontSize: 'var(--text-base)',
                lineHeight: '22px',
                color: 'var(--content-secondary)',
                margin: 0,
              }}
            >
              {now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Slackbot recommendation cards */}
          <div>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 700,
                fontSize: 'var(--text-caption)',
                lineHeight: '18px',
                color: 'var(--content-secondary)',
                margin: '0 0 10px 0',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Slackbot suggestions
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <RecommendationCard
                icon="✉️"
                title="Reach your latest leads"
                body="You have 14 new leads from the past 7 days. Send them an intro email while they're warm."
                buttonLabel="Send intro email"
                buttonVariant="inactive"
                onButtonClick={() => {}}
              />
              <RecommendationCard
                icon="🚀"
                title="Launch a landing page for your AI Advisor offering"
                body="Turn interest into signups. Create a branded landing page for your FinPath AI Advisor product in minutes."
                buttonLabel="Create landing page"
                buttonVariant="primary"
                onButtonClick={() => onCreateLandingPage?.()}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
