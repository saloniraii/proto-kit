/**
 * SetupCrmView Organism
 *
 * Blank-state landing for the "Set up your CRM" page.
 */

import { Icon, type IconName } from '../atoms/Icon';

interface JourneyTask {
  label: string;
  done: boolean;
}

interface JourneyCardProps {
  title: string;
  icon: IconName;
  accentColor: string;
  accentSurface: string;
  tasks: JourneyTask[];
}

function JourneyCard({
  title,
  icon,
  accentColor,
  accentSurface,
  tasks,
}: JourneyCardProps) {
  const completed = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        padding: '24px',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--outline-tertiary)',
        backgroundColor: 'var(--base-primary)',
        boxShadow: 'var(--shadow-sm)',
        cursor: 'pointer',
        transition: 'transform 120ms ease, box-shadow 120ms ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: accentSurface,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon name={icon} size={24} color={accentColor} />
        </div>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: 'var(--text-large)',
            color: 'var(--content-primary)',
            margin: 0,
          }}
        >
          {title}
        </p>
      </div>

      {/* Progress */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-small)',
            color: 'var(--content-secondary)',
          }}
        >
          <span>
            {completed} of {total} tasks complete
          </span>
          <span style={{ fontWeight: 700, color: accentColor }}>
            {progress}%
          </span>
        </div>
        <div
          style={{
            height: '6px',
            width: '100%',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--surface-highlight-1)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              backgroundColor: accentColor,
              borderRadius: 'var(--radius-full)',
              transition: 'width 240ms ease',
            }}
          />
        </div>
      </div>

      {/* Task list */}
      <ul
        style={{
          margin: 0,
          padding: 0,
          listStyle: 'none',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {tasks.map((task) => (
          <li
            key={task.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-base)',
              color: task.done
                ? 'var(--content-secondary)'
                : 'var(--content-primary)',
              textDecoration: task.done ? 'line-through' : 'none',
            }}
          >
            <span
              style={{
                width: '16px',
                height: '16px',
                borderRadius: 'var(--radius-full)',
                border: task.done
                  ? `2px solid ${accentColor}`
                  : '2px solid var(--outline-tertiary)',
                backgroundColor: task.done ? accentColor : 'transparent',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {task.done && (
                <Icon name="check" size={10} color="#ffffff" />
              )}
            </span>
            <span>{task.label}</span>
          </li>
        ))}
      </ul>

      {/* Footer CTA */}
      <div
        style={{
          marginTop: 'auto',
          paddingTop: '8px',
          fontFamily: 'var(--font-sans)',
          fontWeight: 700,
          fontSize: 'var(--text-base)',
          color: accentColor,
        }}
      >
        Continue setup →
      </div>
    </div>
  );
}

export function SetupCrmView() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        backgroundColor: 'var(--base-primary)',
        overflow: 'auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          height: '49px',
          alignItems: 'center',
          paddingLeft: '20px',
          paddingRight: '16px',
          borderBottom: '1px solid var(--outline-tertiary)',
          flexShrink: 0,
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: 'var(--text-large)',
            color: 'var(--content-primary)',
            margin: 0,
          }}
        >
          Set up your CRM
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '40px',
          padding: '48px 40px',
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        {/* Welcome block */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            maxWidth: '640px',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 'var(--text-headline)',
              color: 'var(--content-primary)',
              margin: 0,
            }}
          >
            🎉 Welcome, Carmen! 🚀
          </p>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 'var(--text-large)',
              color: 'var(--content-primary)',
              margin: 0,
            }}
          >
            Let's get your CRM working for you and your business!
            <br />
            <span style={{ fontWeight: 400 }}>(Some assembly required. 🪛)</span>
          </p>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: 'var(--text-base)',
              lineHeight: 'var(--leading-relaxed)',
              color: 'var(--content-secondary)',
              margin: 0,
            }}
          >
            Close more deals in <strong>Sales</strong>, delight customers in{' '}
            <strong>Service</strong>, and grow your audience in{' '}
            <strong>Marketing</strong> — all without leaving Slack.
          </p>
        </div>

        {/* Journey cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '20px',
            width: '100%',
          }}
        >
          <JourneyCard
            title="Sales"
            icon="sf-lead"
            accentColor="var(--color-jade-50)"
            accentSurface="var(--color-jade-10)"
            tasks={[
              { label: 'Import your contacts', done: true },
              { label: 'Set up your pipeline stages', done: false },
              { label: 'Connect your inbox', done: false },
              { label: 'Create your first deal', done: false },
              { label: 'Invite your sales team', done: false },
            ]}
          />
          <JourneyCard
            title="Service"
            icon="headphones"
            accentColor="var(--color-ocean-50)"
            accentSurface="var(--color-ocean-10)"
            tasks={[
              { label: 'Connect a support channel', done: false },
              { label: 'Set up case routing rules', done: false },
              { label: 'Add knowledge articles', done: false },
              { label: 'Define your SLAs', done: false },
            ]}
          />
          <JourneyCard
            title="Marketing"
            icon="send"
            accentColor="var(--color-paprika-50)"
            accentSurface="var(--color-paprika-10)"
            tasks={[
              { label: 'Connect email and social', done: false },
              { label: 'Build your first audience', done: false },
              { label: 'Launch a campaign', done: false },
              { label: 'Set up a landing page', done: false },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
