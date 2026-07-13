import type { CSSProperties } from 'react';

interface PricingCalculatorProps {
  billingTerm: '1m' | '12m';
  onBillingTermChange: (term: '1m' | '12m') => void;
  planId?: string;
  seats?: number;
}

const features = [
  'Unlimited message and file history',
  'Group meetings with AI notes',
  'Work securely with external organizations',
  'Unlimited app integrations, including AI assistants',
];

const planCatalog: Record<
  string,
  { name: string; monthlyPerSeat: number; yearlyPerSeat: number }
> = {
  free: { name: 'Salesforce Free', monthlyPerSeat: 0, yearlyPerSeat: 0 },
  starter: { name: 'Starter Suite', monthlyPerSeat: 25, yearlyPerSeat: 25 },
  pro: { name: 'Pro Suite', monthlyPerSeat: 100, yearlyPerSeat: 100 },
};

export function PricingCalculator({
  billingTerm,
  onBillingTermChange,
  planId,
  seats = 1,
}: PricingCalculatorProps) {
  const isSalesforcePlan = !!(planId && planCatalog[planId]);
  const plan = (planId && planCatalog[planId]) || {
    name: 'Slack Pro',
    monthlyPerSeat: 8.75,
    yearlyPerSeat: 7.25,
  };
  const monthlyPerSeat =
    billingTerm === '1m' ? plan.monthlyPerSeat : plan.yearlyPerSeat;
  const subtotal = monthlyPerSeat * seats;
  const discount = planId === 'starter' ? subtotal * 0.7 : subtotal * 0.5;
  const tax = 0;
  const dueToday = subtotal - discount + tax;

  return (
    <div
      style={{
        backgroundColor: 'var(--base-primary)',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '0.5rem',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img
              src="images/salesforce.svg"
              alt=""
              aria-hidden="true"
              style={{ width: '20px', height: '20px', flexShrink: 0 }}
            />
            <h3
              style={{
                margin: 0,
                fontSize: 'var(--text-subtitle)',
                fontWeight: 'var(--weight-bold)',
              }}
            >
              {plan.name}
            </h3>
          </div>
        </div>
        <select
          value={billingTerm}
          onChange={(e) =>
            onBillingTermChange(e.target.value as '1m' | '12m')
          }
          aria-label="Choose billing term"
          style={{
            marginTop: '8px',
            padding: '6px 10px',
            border: '1px solid var(--outline-tertiary)',
            borderRadius: '4px',
            fontSize: 'var(--text-caption)',
            backgroundColor: 'var(--base-primary)',
            color: 'var(--content-primary)',
            fontFamily: 'inherit',
            cursor: 'pointer',
          }}
        >
          <option value="1m">Billed monthly</option>
          <option value="12m">Billed yearly</option>
        </select>
      </div>

      <div>
        <div
          style={{
            fontSize: 'var(--text-caption)',
            fontWeight: 'var(--weight-bold)',
            color: 'var(--content-secondary)',
            marginBottom: '8px',
          }}
        >
          Top Features
        </div>
        <ul
          style={{
            margin: 0,
            padding: 0,
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          {features.map((f) => (
            <li
              key={f}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                fontSize: 'var(--text-caption)',
                color: 'var(--content-secondary)',
              }}
            >
              <CheckIcon />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        style={{
          height: '1px',
          backgroundColor: 'var(--outline-tertiary)',
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <Row
          label={
            <>
              ${monthlyPerSeat.toFixed(2)} USD{' '}
              <span style={{ color: 'var(--content-tertiary)' }}>×</span> {seats}{' '}
              {seats === 1 ? 'member' : 'members'}
            </>
          }
          value={`$${subtotal.toFixed(2)} USD`}
        />
        <Row
          label={`Plan discount (${planId === 'starter' ? 70 : 50}%)`}
          value={`-$${discount.toFixed(2)} USD`}
        />
        <Row label="Sales tax" value={`$${tax.toFixed(2)} USD`} />
      </div>

      <div
        style={{
          borderTop: '1px solid var(--outline-tertiary)',
          paddingTop: '12px',
        }}
      >
        <Row
          label={<strong>Due on 6/19/2026</strong>}
          value={<strong>${dueToday.toFixed(2)} USD</strong>}
        />
        <div
          style={{
            marginTop: '4px',
            fontSize: 'var(--text-micro)',
            color: 'var(--content-tertiary)',
          }}
        >
          28 days left in trial
        </div>
      </div>

      {!isSalesforcePlan && (
        <div
          style={{
            display: 'flex',
            gap: '8px',
            padding: '12px',
            border: '1px solid var(--outline-tertiary)',
            borderRadius: '6px',
            fontSize: 'var(--text-caption)',
            color: 'var(--content-secondary)',
            alignItems: 'flex-start',
          }}
        >
          <span aria-hidden style={{ fontSize: '14px' }}>ℹ️</span>
          <div>
            <strong style={{ color: 'var(--content-primary)' }}>
              This is an estimate.
            </strong>{' '}
            You'll be charged based on the number of members on your team on
            your renewal date.{' '}
            <a
              href="#"
              style={{
                color: 'var(--content-link)',
                fontWeight: 'var(--weight-bold)',
                textDecoration: 'none',
              }}
            >
              Learn more
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        style={{
          padding: '14px 16px',
          backgroundColor: 'var(--color-aubergine-80)',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          fontFamily: 'inherit',
          fontSize: 'var(--text-base)',
          fontWeight: 'var(--weight-bold)',
          cursor: 'pointer',
        }}
      >
        Purchase {plan.name}
      </button>

      <p
        style={{
          margin: 0,
          fontSize: 'var(--text-micro)',
          lineHeight: 'var(--leading-micro)',
          color: 'var(--content-tertiary)',
        }}
      >
        You can cancel your plan at any time. Purchases made by credit card
        can't be refunded, although your credit can be transferred. By
        purchasing, you agree to our{' '}
        <a href="#" style={linkStyle}>
          Customer Terms of Service
        </a>
        .
      </p>
    </div>
  );
}

function Row({
  label,
  value,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        gap: '12px',
        fontSize: 'var(--text-caption)',
        color: 'var(--content-secondary)',
      }}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function CheckIcon() {
  return (
    <span
      aria-hidden
      style={{
        color: 'var(--color-aubergine-80)',
        flexShrink: 0,
        marginTop: '2px',
        display: 'inline-flex',
      }}
    >
      <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
        <path
          fillRule="evenodd"
          d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0z"
          clipRule="evenodd"
        />
      </svg>
    </span>
  );
}

const linkStyle: CSSProperties = {
  color: 'var(--content-link)',
  textDecoration: 'none',
};
