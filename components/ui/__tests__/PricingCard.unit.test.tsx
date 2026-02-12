import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { PricingCard } from '../PricingGrid';
import type { PricingCardProps } from '../PricingGrid';

const defaultProps: PricingCardProps = {
  title: 'Pro',
  monthlyPrice: 29,
  annualPrice: 290,
  billingCycle: 'monthly',
  features: ['10 projects', 'Priority support', 'Custom domains'],
  ctaText: 'Get started',
};

describe('PricingCard', () => {
  // --- Happy path tests ---

  it('should render the plan title as an h3 heading', () => {
    render(<PricingCard {...defaultProps} />);
    const heading = screen.getByRole('heading', { level: 3, name: 'Pro' });
    expect(heading).toBeInTheDocument();
  });

  it('should render the monthly price when billingCycle is monthly', () => {
    render(<PricingCard {...defaultProps} billingCycle="monthly" />);
    expect(screen.getByText('$29')).toBeInTheDocument();
  });

  it('should render the annual price when billingCycle is annual', () => {
    render(<PricingCard {...defaultProps} billingCycle="annual" />);
    expect(screen.getByText('$290')).toBeInTheDocument();
  });

  it('should render all features as list items', () => {
    render(<PricingCard {...defaultProps} />);
    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('10 projects');
    expect(items[1]).toHaveTextContent('Priority support');
    expect(items[2]).toHaveTextContent('Custom domains');
  });

  it('should render a CTA button with an aria-label including the plan name', () => {
    render(<PricingCard {...defaultProps} />);
    const button = screen.getByRole('button', { name: /pro/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-label', expect.stringContaining('Pro'));
  });

  it('should render the CTA button text', () => {
    render(<PricingCard {...defaultProps} ctaText="Subscribe now" />);
    const button = screen.getByRole('button');
    expect(button).toHaveTextContent('Subscribe now');
  });

  // --- Highlighted / modifier tests ---

  it('should apply .pricing-card--highlighted class when highlighted is true', () => {
    const { container } = render(<PricingCard {...defaultProps} highlighted />);
    const card = container.querySelector('.pricing-card');
    expect(card).toHaveClass('pricing-card--highlighted');
  });

  it('should render a "Popular" badge when highlighted is true', () => {
    render(<PricingCard {...defaultProps} highlighted />);
    expect(screen.getByText('Popular')).toBeInTheDocument();
  });

  it('should NOT apply .pricing-card--highlighted class when highlighted is false', () => {
    const { container } = render(<PricingCard {...defaultProps} highlighted={false} />);
    const card = container.querySelector('.pricing-card');
    expect(card).not.toHaveClass('pricing-card--highlighted');
  });

  it('should NOT render a "Popular" badge when highlighted is false', () => {
    const { container } = render(<PricingCard {...defaultProps} highlighted={false} />);
    expect(container.querySelector('.pricing-card')).toBeInTheDocument();
    expect(screen.queryByText('Popular')).not.toBeInTheDocument();
  });

  it('should NOT render a "Popular" badge when highlighted prop is omitted', () => {
    const { container } = render(<PricingCard {...defaultProps} />);
    expect(container.querySelector('.pricing-card')).toBeInTheDocument();
    expect(screen.queryByText('Popular')).not.toBeInTheDocument();
  });

  // --- BEM class naming ---

  it('should have the base BEM class .pricing-card on the root element', () => {
    const { container } = render(<PricingCard {...defaultProps} />);
    expect(container.querySelector('.pricing-card')).toBeInTheDocument();
  });

  // --- Edge cases ---

  it('should render correctly with an empty features list', () => {
    render(<PricingCard {...defaultProps} features={[]} />);
    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('should render price of $0 for free plans', () => {
    render(<PricingCard {...defaultProps} title="Free" monthlyPrice={0} annualPrice={0} />);
    expect(screen.getByText('$0')).toBeInTheDocument();
  });

  it('should display "/mo" suffix for monthly billing', () => {
    render(<PricingCard {...defaultProps} billingCycle="monthly" />);
    expect(screen.getByText('/mo')).toBeInTheDocument();
  });

  it('should display "/yr" suffix for annual billing', () => {
    render(<PricingCard {...defaultProps} billingCycle="annual" />);
    expect(screen.getByText('/yr')).toBeInTheDocument();
  });

  // --- Additional edge cases ---

  it('should render large price values correctly', () => {
    render(<PricingCard {...defaultProps} monthlyPrice={999} billingCycle="monthly" />);
    expect(screen.getByText('$999')).toBeInTheDocument();
  });

  it('should render a single feature as a list with one item', () => {
    render(<PricingCard {...defaultProps} features={['Only feature']} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent('Only feature');
  });

  it('should render the card as an article element for semantic structure', () => {
    const { container } = render(<PricingCard {...defaultProps} />);
    const article = container.querySelector('article.pricing-card');
    expect(article).toBeInTheDocument();
  });

  // --- Error handling / boundary tests ---

  it('should handle special characters in feature text', () => {
    render(<PricingCard {...defaultProps} features={['24/7 support', 'API access & webhooks']} />);
    expect(screen.getByText('24/7 support')).toBeInTheDocument();
    expect(screen.getByText('API access & webhooks')).toBeInTheDocument();
  });

  it('should include plan name in aria-label for different plan titles', () => {
    render(<PricingCard {...defaultProps} title="Enterprise" ctaText="Contact sales" />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', expect.stringContaining('Enterprise'));
  });

  it('should render price and period suffix within the same card', () => {
    const { container } = render(<PricingCard {...defaultProps} billingCycle="monthly" />);
    const card = container.querySelector('.pricing-card');
    expect(card).toBeInTheDocument();
    expect(card!.textContent).toContain('$29');
    expect(card!.textContent).toContain('/mo');
  });

  it('should render many features without errors', () => {
    const manyFeatures = Array.from({ length: 20 }, (_, i) => `Feature ${i + 1}`);
    render(<PricingCard {...defaultProps} features={manyFeatures} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(20);
  });

  it('should render CTA button as a focusable element', () => {
    render(<PricingCard {...defaultProps} />);
    const button = screen.getByRole('button');
    button.focus();
    expect(document.activeElement).toBe(button);
  });

  // --- Badge BEM element class ---

  it('should apply BEM element class .pricing-card__badge on the Popular badge', () => {
    const { container } = render(<PricingCard {...defaultProps} highlighted />);
    const badge = container.querySelector('.pricing-card__badge');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('Popular');
  });

  // --- Price container BEM element class ---

  it('should apply BEM element class .pricing-card__price on the price container', () => {
    const { container } = render(<PricingCard {...defaultProps} />);
    const priceEl = container.querySelector('.pricing-card__price');
    expect(priceEl).toBeInTheDocument();
  });

  // --- Features list BEM element class ---

  it('should apply BEM element class .pricing-card__features on the features list', () => {
    const { container } = render(<PricingCard {...defaultProps} />);
    const featuresList = container.querySelector('.pricing-card__features');
    expect(featuresList).toBeInTheDocument();
  });

  // --- CTA button BEM element class ---

  it('should apply BEM element class .pricing-card__cta on the CTA button', () => {
    const { container } = render(<PricingCard {...defaultProps} />);
    const cta = container.querySelector('.pricing-card__cta');
    expect(cta).toBeInTheDocument();
  });

  // --- onCtaClick callback ---

  it('should call onCtaClick when the CTA button is clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<PricingCard {...defaultProps} onCtaClick={handleClick} />);
    const button = screen.getByRole('button');
    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should not throw when CTA is clicked without onCtaClick handler', async () => {
    const user = userEvent.setup();
    render(<PricingCard {...defaultProps} />);
    const button = screen.getByRole('button');
    await expect(user.click(button)).resolves.not.toThrow();
  });

  // --- Title BEM element class ---

  it('should apply BEM element class .pricing-card__title on the heading', () => {
    const { container } = render(<PricingCard {...defaultProps} />);
    const title = container.querySelector('.pricing-card__title');
    expect(title).toBeInTheDocument();
    expect(title?.tagName).toBe('H3');
  });
});
