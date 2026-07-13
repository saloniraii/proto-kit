import { useState } from 'react';
import { fieldStyle, labelStyle, sectionHeadingStyle, sectionStyle } from './styles';

type PaymentTab = 'card' | 'bank' | 'us-bank';

interface PaymentMethodSectionProps {
  cardOnly?: boolean;
}

export function PaymentMethodSection({ cardOnly = false }: PaymentMethodSectionProps) {
  const [tab, setTab] = useState<PaymentTab>('card');
  const activeTab = cardOnly ? 'card' : tab;

  return (
    <section style={sectionStyle}>
      <h3 style={sectionHeadingStyle}>
        2. {cardOnly ? 'Payment info' : 'Payment method'}
      </h3>

      {!cardOnly && (
        <div
          style={{
            display: 'flex',
            border: '1px solid var(--outline-tertiary)',
            borderRadius: '6px',
            padding: '4px',
            marginBottom: '20px',
            gap: '4px',
          }}
          role="tablist"
        >
          <PaymentTabButton
            active={tab === 'card'}
            onClick={() => setTab('card')}
            label="Card"
          />
          <PaymentTabButton
            active={tab === 'bank'}
            onClick={() => setTab('bank')}
            label="Cash App Pay"
          />
          <PaymentTabButton
            active={tab === 'us-bank'}
            onClick={() => setTab('us-bank')}
            label="US bank account"
          />
        </div>
      )}

      {activeTab === 'card' && <CardForm />}
      {activeTab === 'bank' && (
        <Placeholder text="You'll be redirected to Cash App to complete your payment." />
      )}
      {activeTab === 'us-bank' && (
        <Placeholder text="Search for your bank or enter your routing and account numbers." />
      )}
    </section>
  );
}

function PaymentTabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      style={{
        flex: 1,
        padding: '8px 12px',
        backgroundColor: active ? 'var(--base-primary)' : 'transparent',
        border: 'none',
        borderRadius: '4px',
        boxShadow: active
          ? '0 1px 2px rgba(0, 0, 0, 0.08)'
          : 'none',
        fontFamily: 'inherit',
        fontSize: 'var(--text-base)',
        fontWeight: active ? 700 : 400,
        color: 'var(--content-primary)',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
}

function CardForm() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <label htmlFor="card_number" style={labelStyle}>
          Card number
        </label>
        <input
          id="card_number"
          type="text"
          inputMode="numeric"
          placeholder="1234 1234 1234 1234"
          style={fieldStyle}
        />
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label htmlFor="card_exp" style={labelStyle}>
            Expiry
          </label>
          <input
            id="card_exp"
            type="text"
            placeholder="MM / YY"
            style={fieldStyle}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label htmlFor="card_cvc" style={labelStyle}>
            CVC
          </label>
          <input id="card_cvc" type="text" placeholder="CVC" style={fieldStyle} />
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <label htmlFor="card_name" style={labelStyle}>
          Cardholder name
        </label>
        <input id="card_name" type="text" style={fieldStyle} />
      </div>
    </div>
  );
}

function Placeholder({ text }: { text: string }) {
  return (
    <div
      style={{
        padding: '32px 16px',
        textAlign: 'center',
        color: 'var(--content-secondary)',
        backgroundColor: 'var(--base-secondary)',
        border: '1px dashed var(--outline-tertiary)',
        borderRadius: '6px',
        fontSize: 'var(--text-caption)',
      }}
    >
      {text}
    </div>
  );
}
