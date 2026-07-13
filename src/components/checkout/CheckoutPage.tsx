/**
 * CheckoutPage
 *
 * Slack admin checkout flow — modeled after pay.slack.com/checkout.
 * Aubergine discount banner, header, two-column body (left: org info +
 * payment method; right: sticky pricing calculator).
 *
 * Stripe-rendered address and card iframes are mocked with plain inputs
 * (this is a static prototype with no payment processor).
 */

import { useState } from 'react';
import { CheckoutHeader } from './CheckoutHeader';
import { DiscountBanner } from './DiscountBanner';
import { OrganizationInfoSection } from './OrganizationInfoSection';
import { PaymentMethodSection } from './PaymentMethodSection';
import { PricingCalculator } from './PricingCalculator';

interface CheckoutPageProps {
  workspaceName: string;
  planId?: string;
  seats?: number;
}

export function CheckoutPage({
  workspaceName,
  planId,
  seats = 1,
}: CheckoutPageProps) {
  const [billingTerm, setBillingTerm] = useState<'1m' | '12m'>('1m');
  const isSalesforcePlan =
    planId === 'free' || planId === 'starter' || planId === 'pro';

  return (
    <div>
      <CheckoutHeader workspaceName={workspaceName} />
      <DiscountBanner />

      <main
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '32px 24px 64px',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 360px',
          gap: '32px',
          alignItems: 'start',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--base-primary)',
            border: '1px solid var(--outline-tertiary)',
            borderRadius: '0.5rem',
            padding: '8px 32px',
          }}
        >
          <OrganizationInfoSection />
          <div
            style={{
              borderTop: '1px solid var(--outline-tertiary)',
              margin: '0 -32px',
            }}
          />
          <PaymentMethodSection cardOnly={isSalesforcePlan} />
        </div>

        <aside style={{ position: 'sticky', top: '24px' }}>
          <PricingCalculator
            billingTerm={billingTerm}
            onBillingTermChange={setBillingTerm}
            planId={planId}
            seats={seats}
          />
        </aside>
      </main>
    </div>
  );
}
