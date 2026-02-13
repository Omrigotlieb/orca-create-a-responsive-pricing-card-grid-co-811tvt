import { useState, useRef, KeyboardEvent } from 'react';
import './PricingGrid.css';

/** Props for an individual pricing card. */
export interface PricingCardProps {
  /** Plan name displayed as the card heading. */
  title: string;
  /** Monthly price in whole dollars. */
  monthlyPrice: number;
  /** Annual price in whole dollars. */
  annualPrice: number;
  /** Which billing cycle to display. */
  billingCycle: 'monthly' | 'annual';
  /** List of feature descriptions. */
  features: string[];
  /** Text shown on the call-to-action button. */
  ctaText: string;
  /** When true, applies accent border and shows a "Popular" badge. */
  highlighted?: boolean;
  /** Optional click handler for the CTA button. */
  onCtaClick?: () => void;
}

/**
 * Renders a single pricing plan card with title, price, features, and CTA.
 * Uses BEM class naming: `.pricing-card`, `.pricing-card--highlighted`, etc.
 */
export function PricingCard({
  title,
  monthlyPrice,
  annualPrice,
  billingCycle,
  features,
  ctaText,
  highlighted,
  onCtaClick,
}: PricingCardProps) {
  const price = billingCycle === 'annual' ? annualPrice : monthlyPrice;
  const suffix = billingCycle === 'annual' ? '/yr' : '/mo';
  const periodLabel = billingCycle === 'annual' ? 'per year' : 'per month';
  const titleId = `pricing-title-${title.toLowerCase().replace(/\s+/g, '-')}`;

  const rootClassName = [
    'pricing-card',
    highlighted ? 'pricing-card--highlighted' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={rootClassName} aria-labelledby={titleId}>
      {highlighted && (
        <span className="pricing-card__badge" aria-hidden="true">Popular</span>
      )}
      <h3 className="pricing-card__title" id={titleId}>{title}</h3>
      {highlighted && (
        <span className="pricing-card__sr-only">Popular plan</span>
      )}
      <div className="pricing-card__price" aria-label={`${price} dollars ${periodLabel}`}>
        <span className="pricing-card__price-value" aria-hidden="true">${price}</span>
        <span className="pricing-card__price-suffix" aria-hidden="true">{suffix}</span>
      </div>
      <ul className="pricing-card__features" role="list">
        {features.map((feature, index) => (
          <li key={index} className="pricing-card__feature">
            {feature}
          </li>
        ))}
      </ul>
      <button
        className="pricing-card__cta"
        aria-label={`${ctaText} with ${title} plan`}
        onClick={onCtaClick}
      >
        {ctaText}
      </button>
    </article>
  );
}

/** Pricing plan data used by the grid. */
interface PlanConfig {
  title: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  ctaText: string;
  highlighted: boolean;
}

/** Default plan definitions: Free, Pro, Enterprise. */
const PLANS: PlanConfig[] = [
  {
    title: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    features: ['1 project', 'Community support', 'Basic analytics'],
    ctaText: 'Get started',
    highlighted: false,
  },
  {
    title: 'Pro',
    monthlyPrice: 29,
    annualPrice: 290,
    features: ['10 projects', 'Priority support', 'Custom domains', 'Advanced analytics'],
    ctaText: 'Get started',
    highlighted: true,
  },
  {
    title: 'Enterprise',
    monthlyPrice: 99,
    annualPrice: 990,
    features: ['Unlimited projects', 'Dedicated support', 'Custom integrations', 'SLA guarantee'],
    ctaText: 'Contact sales',
    highlighted: false,
  },
];

const BILLING_OPTIONS: Array<'monthly' | 'annual'> = ['monthly', 'annual'];

/**
 * Renders a responsive pricing grid with a monthly/annual toggle
 * and three plan cards (Free, Pro, Enterprise).
 */
export function PricingGrid() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const monthlyRef = useRef<HTMLSpanElement>(null);
  const annualRef = useRef<HTMLSpanElement>(null);

  const refs: Record<string, React.RefObject<HTMLSpanElement | null>> = {
    monthly: monthlyRef,
    annual: annualRef,
  };

  const handleToggle = (cycle: 'monthly' | 'annual') => {
    setBillingCycle(cycle);
  };

  const handleKeyDown = (cycle: 'monthly' | 'annual') => (e: KeyboardEvent) => {
    const currentIndex = BILLING_OPTIONS.indexOf(cycle);
    let newCycle: 'monthly' | 'annual' | null = null;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      newCycle = BILLING_OPTIONS[(currentIndex + 1) % BILLING_OPTIONS.length];
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      newCycle = BILLING_OPTIONS[(currentIndex - 1 + BILLING_OPTIONS.length) % BILLING_OPTIONS.length];
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleToggle(cycle);
      return;
    }

    if (newCycle) {
      handleToggle(newCycle);
      refs[newCycle].current?.focus();
    }
  };

  return (
    <section aria-labelledby="pricing-heading">
      <div className="pricing-grid">
        <h2 id="pricing-heading">Pricing</h2>

        <div
          className="pricing-grid__toggle"
          role="radiogroup"
          aria-label="Billing cycle"
        >
          <span
            ref={monthlyRef}
            className={`pricing-grid__toggle-option${billingCycle === 'monthly' ? ' pricing-grid__toggle-option--active' : ''}`}
            role="radio"
            aria-checked={billingCycle === 'monthly'}
            tabIndex={billingCycle === 'monthly' ? 0 : -1}
            onClick={() => handleToggle('monthly')}
            onKeyDown={handleKeyDown('monthly')}
          >
            Monthly
          </span>
          <span
            ref={annualRef}
            className={`pricing-grid__toggle-option${billingCycle === 'annual' ? ' pricing-grid__toggle-option--active' : ''}`}
            role="radio"
            aria-checked={billingCycle === 'annual'}
            tabIndex={billingCycle === 'annual' ? 0 : -1}
            onClick={() => handleToggle('annual')}
            onKeyDown={handleKeyDown('annual')}
          >
            Annual
          </span>
        </div>

        <div className="pricing-grid__cards" aria-live="polite" aria-atomic="false">
          {PLANS.map((plan) => (
            <PricingCard
              key={plan.title}
              title={plan.title}
              monthlyPrice={plan.monthlyPrice}
              annualPrice={plan.annualPrice}
              billingCycle={billingCycle}
              features={plan.features}
              ctaText={plan.ctaText}
              highlighted={plan.highlighted}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
