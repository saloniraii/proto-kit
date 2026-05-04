/**
 * AnalyticsDashboardView Organism
 *
 * Seller analytics dashboard. Mirrors the Today/Slackbot view pattern:
 * white rounded panel, centered column, section-per-concern. Rough
 * layout sketch — all data mocked.
 */

import { Icon } from '../atoms/Icon';
import {
  mockKpis,
  mockPipelineStages,
  mockTopDeals,
  mockRecentActivity,
  type KpiMetric,
  type PipelineStage,
  type DealRow,
  type ActivityRow,
} from '../../data/mockSellerAnalytics';

function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingBottom: '12px',
      }}
    >
      <h2
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 700,
          fontSize: '15px',
          lineHeight: '22px',
          color: 'var(--content-primary)',
          margin: 0,
        }}
      >
        {title}
      </h2>
      {action && (
        <button
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            color: 'var(--content-highlight-1)',
            fontWeight: 600,
          }}
        >
          {action}
        </button>
      )}
    </div>
  );
}

function KpiCard({ metric }: { metric: KpiMetric }) {
  const deltaColor =
    metric.deltaDirection === 'up'
      ? 'var(--color-jade-60)'
      : metric.deltaDirection === 'down'
        ? 'var(--color-paprika-60)'
        : 'var(--content-secondary)';

  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: '160px',
        backgroundColor: 'var(--color-white)',
        border: '1px solid var(--outline-tertiary, #eaeaea)',
        borderRadius: '12px',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.04)',
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '12px',
          lineHeight: '16px',
          color: 'var(--content-secondary)',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}
      >
        {metric.label}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '24px',
          lineHeight: '30px',
          color: 'var(--content-primary)',
          fontWeight: 700,
        }}
      >
        {metric.value}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2px',
            color: deltaColor,
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            fontWeight: 600,
            lineHeight: '18px',
          }}
        >
          {metric.deltaDirection !== 'flat' && (
            <Icon
              name={metric.deltaDirection === 'up' ? 'trending-up' : 'trending-down'}
              size={16}
              color={deltaColor}
            />
          )}
          {metric.delta}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            lineHeight: '18px',
            color: 'var(--content-secondary)',
          }}
        >
          {metric.subtitle}
        </span>
      </div>
    </div>
  );
}

function PipelineBar({ stages }: { stages: PipelineStage[] }) {
  const totalCount = stages.reduce((sum, s) => sum + s.count, 0);

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        border: '1px solid var(--outline-tertiary, #eaeaea)',
        borderRadius: '12px',
        padding: '16px',
        boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.04)',
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', paddingBottom: '12px' }}>
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '15px',
            color: 'var(--content-primary)',
          }}
        >
          Pipeline by stage
        </span>
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            color: 'var(--content-secondary)',
          }}
        >
          {totalCount} open · $1.84M
        </span>
      </div>

      {/* Stacked bar */}
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '12px',
          borderRadius: '6px',
          overflow: 'hidden',
          marginBottom: '16px',
        }}
      >
        {stages.map((s) => (
          <div
            key={s.id}
            style={{
              flex: `${s.count} 0 0`,
              backgroundColor: s.color,
            }}
            title={`${s.label}: ${s.count} · ${s.value}`}
          />
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        {stages.map((s) => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: s.color,
                flexShrink: 0,
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '16px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--content-primary)',
                }}
              >
                {s.label}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '12px',
                  color: 'var(--content-secondary)',
                }}
              >
                {s.count} · {s.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DealRowItem({ deal }: { deal: DealRow }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '10px 12px',
        borderRadius: '8px',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--base-secondary, #f8f8f8)')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <span
        style={{
          width: '6px',
          height: '32px',
          borderRadius: '3px',
          backgroundColor: deal.accentColor,
          flexShrink: 0,
        }}
      />
      <Icon name="sf-opportunity" size={20} color="var(--content-secondary)" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 600,
            fontSize: '14px',
            color: 'var(--content-primary)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {deal.account}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '12px',
            color: 'var(--content-secondary)',
            lineHeight: '16px',
          }}
        >
          {deal.stage} · closes {deal.closeDate}
        </div>
      </div>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 700,
          fontSize: '14px',
          color: 'var(--content-primary)',
          flexShrink: 0,
        }}
      >
        {deal.amount}
      </span>
    </div>
  );
}

function ActivityRowItem({ activity }: { activity: ActivityRow }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '10px 12px' }}>
      <div
        style={{
          position: 'relative',
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
        <span
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: activity.accent,
            opacity: 0.15,
          }}
        />
        <Icon name={activity.icon} size={18} color={activity.accent} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 600,
            fontSize: '14px',
            color: 'var(--content-primary)',
            lineHeight: '20px',
          }}
        >
          {activity.title}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            color: 'var(--content-secondary)',
            lineHeight: '18px',
          }}
        >
          {activity.subtitle}
        </div>
      </div>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '12px',
          color: 'var(--content-secondary)',
          flexShrink: 0,
          paddingTop: '2px',
        }}
      >
        {activity.timestamp}
      </span>
    </div>
  );
}

export function AnalyticsDashboardView() {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        height: '100%',
        width: '100%',
        borderTopRightRadius: '6px',
        borderBottomRightRadius: '6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        position: 'relative',
        isolation: 'isolate',
      }}
    >
      {/* Scrollable content */}
      <div
        style={{
          display: 'flex',
          flex: '1 0 0',
          flexDirection: 'column',
          alignItems: 'center',
          minHeight: '1px',
          width: '100%',
          overflowX: 'clip',
          overflowY: 'auto',
          paddingTop: '32px',
          paddingBottom: '48px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            maxWidth: '960px',
            width: '100%',
            paddingLeft: '24px',
            paddingRight: '24px',
            gap: '24px',
          }}
        >
          {/* Header */}
          <div style={{ width: '100%' }}>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                color: 'var(--content-secondary)',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Today · {today}
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'var(--text-headline, 28px)',
                lineHeight: '34px',
                color: 'var(--content-primary)',
                margin: 0,
                marginTop: '4px',
                fontWeight: 700,
              }}
            >
              Seller dashboard
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '14px',
                lineHeight: '20px',
                color: 'var(--content-secondary)',
                margin: 0,
                marginTop: '4px',
              }}
            >
              Your pipeline, performance, and what needs attention today.
            </p>
          </div>

          {/* KPI row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', width: '100%' }}>
            {mockKpis.map((m) => (
              <KpiCard key={m.id} metric={m} />
            ))}
          </div>

          {/* Pipeline */}
          <PipelineBar stages={mockPipelineStages} />

          {/* Two-column: Top deals + Recent activity */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', width: '100%' }}>
            <section
              style={{
                flex: '1 1 360px',
                minWidth: '320px',
                backgroundColor: 'var(--color-white)',
                border: '1px solid var(--outline-tertiary, #eaeaea)',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.04)',
              }}
            >
              <SectionHeader title="Top open deals" action="View all" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {mockTopDeals.map((d) => (
                  <DealRowItem key={d.id} deal={d} />
                ))}
              </div>
            </section>

            <section
              style={{
                flex: '1 1 360px',
                minWidth: '320px',
                backgroundColor: 'var(--color-white)',
                border: '1px solid var(--outline-tertiary, #eaeaea)',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.04)',
              }}
            >
              <SectionHeader title="Recent activity" action="See all" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {mockRecentActivity.map((a) => (
                  <ActivityRowItem key={a.id} activity={a} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
