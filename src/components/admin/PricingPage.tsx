/**
 * PricingPage
 *
 * Salesforce edition pricing grid — three plan cards (Free, Starter, Pro)
 * inside a single rounded container. Landing point when a workspace admin
 * clicks any "Upgrade" affordance on the Organizations list or the org
 * detail Settings tab.
 */

import { useState } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { Tag } from '@lib/slack-kit/tag/tag';
import { TagStyle } from '@lib/slack-kit/tag/types';
import {
  Body,
  Caption,
  Headline,
  Title,
  Typography,
} from '@lib/slack-kit/typography/typography';
import { UnstyledButton } from '@lib/slack-kit/button/unstyled-button';
import styles from './PricingPage.module.css';

type BillingPeriod = 'annually' | 'monthly';

interface Plan {
  id: string;
  name: string;
  tagline: string;
  price: string;
  currency: string;
  cadence: string;
  billed: string;
  pitch: string;
  features: string[];
  cta?: string;
  promo?: string;
}

const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Basic CRM',
    price: '$0',
    currency: 'USD',
    cadence: 'per user per month',
    billed: 'Billed annually',
    pitch: 'The flexible CRM suite for growing businesses. With Free, you get:',
    features: [
      'Contacts, Accounts, Leads, Opportunites',
      'Basic Email',
      'Cases',
      'Invoicing with Pay Now',
    ],
  },
  {
    id: 'starter',
    name: 'Starter Suite',
    tagline: 'Flexible CRM',
    price: '$25',
    currency: 'USD',
    cadence: 'per user per month',
    billed: 'Billed annually',
    pitch:
      'The smart CRM suite with more sales, service, marketing, and commerce tools. With Starter, you’ll get:',
    features: [
      'Built-in sales flows and lead routing',
      'Dynamic email marketing, forms, and analytics',
      'Seamless customer service management',
      'Secure payment links and e-commerce store',
    ],
    cta: 'Purchase Now',
    promo: 'Save 70% with code STARTER70',
  },
  {
    id: 'pro',
    name: 'Pro Suite',
    tagline: 'Expert CRM',
    price: '$100',
    currency: 'USD',
    cadence: 'per user per month',
    billed: 'Billed annually',
    pitch:
      'The flexible CRM suite for growing businesses that need deeper customization. With Pro, you unlock:',
    features: [
      'Sales quoting and forecasting',
      'Enhanced real-time chat',
      'Greater automation and customization',
      'Integration with other tools',
    ],
    cta: 'Purchase Now',
  },
];

interface PricingPageProps {
  orgId?: string;
  onBack?: () => void;
  onPurchase?: (planId: string, users: number) => void;
}

export function PricingPage({ orgId, onBack, onPurchase }: PricingPageProps) {
  const [billing, setBilling] = useState<BillingPeriod>('annually');
  const [users, setUsers] = useState<Record<string, number>>({
    starter: 2,
    pro: 2,
  });

  return (
    <div className={styles.page}>
      {onBack && (
        <UnstyledButton className={styles.breadcrumb} onClick={onBack}>
          <Caption weight="bold">{orgId ?? 'acmeinc'} settings</Caption>
          <SvgIcon name="caret-right" size={12} />
        </UnstyledButton>
      )}

      <div className={styles.titleRow}>
        <img
          src="images/salesforce.svg"
          alt=""
          aria-hidden="true"
          className={styles.titleLogo}
        />
        <Headline className={styles.title}>
          Choose the Salesforce plan that&rsquo;s right for your team
        </Headline>
      </div>

      <div className={styles.gridWrap}>
        <div className={styles.grid}>
          {plans.map((plan) => (
            <div key={plan.id} className={styles.card}>
              {plan.promo ? (
                <Tag style={TagStyle.Jade} className={styles.banner}>
                  <span className={styles.bannerText}>{plan.promo}</span>
                  <span className={styles.bannerIcon} aria-hidden="true">
                    <SvgIcon name="info" size={14} />
                  </span>
                </Tag>
              ) : (
                <div className={styles.bannerSpacer} aria-hidden="true" />
              )}
              <div className={styles.cardHead}>
                <Title>{plan.name}</Title>
                <Body>{plan.tagline}</Body>
              </div>

              <div className={styles.priceRow}>
                <div className={styles.priceLeft}>
                  <div className={styles.priceLine}>
                    <span className={styles.priceAmount}>{plan.price}</span>
                    <Caption weight="bold" className={styles.priceCurrency}>
                      {plan.currency}
                    </Caption>
                  </div>
                  <div className={styles.priceCadence}>
                    <Caption weight="bold">{plan.cadence}</Caption>
                    <Caption>{plan.billed}</Caption>
                  </div>
                </div>
                {plan.id === 'starter' && (
                  <select
                    className={styles.billingSelect}
                    value={billing}
                    onChange={(e) => setBilling(e.target.value as BillingPeriod)}
                    aria-label="Billing period"
                  >
                    <option value="annually">Annually</option>
                    <option value="monthly">Monthly</option>
                  </select>
                )}
              </div>

              <Body className={styles.pitch}>{plan.pitch}</Body>

              <ul className={styles.features}>
                {plan.features.map((f) => (
                  <li key={f} className={styles.feature}>
                    <span className={styles.checkIcon} aria-hidden="true">
                      <SvgIcon name="check" size={16} />
                    </span>
                    <Body>{f}</Body>
                  </li>
                ))}
              </ul>

              {plan.cta && (
                <div className={styles.ctaRow}>
                  <label
                    className={styles.usersLabel}
                    htmlFor={`users-${plan.id}`}
                  >
                    <Typography variant="caption" weight="bold" as="span">
                      Number of Users
                    </Typography>
                  </label>
                  <div className={styles.ctaControls}>
                    <input
                      id={`users-${plan.id}`}
                      type="number"
                      min={1}
                      className={styles.usersInput}
                      value={users[plan.id] ?? 1}
                      onChange={(e) =>
                        setUsers((prev) => ({
                          ...prev,
                          [plan.id]: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                    />
                    <UnstyledButton
                      className={styles.buttonPrimary}
                      onClick={() =>
                        onPurchase?.(plan.id, users[plan.id] ?? 1)
                      }
                    >
                      {plan.cta}
                    </UnstyledButton>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
