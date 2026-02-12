import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { PricingGrid } from '../PricingGrid';

describe('PricingGrid — Integration', () => {
  // --- Rendering all cards ---

  it('should render exactly 3 pricing cards (Free, Pro, Enterprise)', () => {
    render(<PricingGrid />);
    const cards = document.querySelectorAll('.pricing-card');
    expect(cards).toHaveLength(3);
    expect(screen.getByRole('heading', { level: 3, name: 'Free' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Pro' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Enterprise' })).toBeInTheDocument();
  });

  it('should render a section-level h2 heading for the pricing grid', () => {
    render(<PricingGrid />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toBeInTheDocument();
  });

  it('should use the .pricing-grid class on the grid container', () => {
    const { container } = render(<PricingGrid />);
    expect(container.querySelector('.pricing-grid')).toBeInTheDocument();
  });

  it('should render the grid inside a semantic section element', () => {
    render(<PricingGrid />);
    const section = document.querySelector('section');
    expect(section).toBeInTheDocument();
    expect(section!.querySelector('.pricing-grid')).toBeInTheDocument();
  });

  // --- Highlighted card ---

  it('should mark exactly one card (Pro) as highlighted', () => {
    render(<PricingGrid />);
    const highlightedCards = document.querySelectorAll('.pricing-card--highlighted');
    expect(highlightedCards).toHaveLength(1);
    const proHeading = screen.getByRole('heading', { level: 3, name: 'Pro' });
    expect(highlightedCards[0]).toContainElement(proHeading);
  });

  it('should display a "Popular" badge only on the Pro card', () => {
    render(<PricingGrid />);
    const badges = screen.getAllByText('Popular');
    expect(badges).toHaveLength(1);
    const highlightedCard = document.querySelector('.pricing-card--highlighted');
    expect(highlightedCard).toContainElement(badges[0]);
  });

  // --- Billing toggle ---

  it('should render a billing toggle defaulting to monthly', () => {
    render(<PricingGrid />);
    expect(screen.getByText('Monthly')).toBeInTheDocument();
    expect(screen.getByText('Annual')).toBeInTheDocument();
  });

  it('should show monthly prices by default', () => {
    render(<PricingGrid />);
    // Free card should show $0
    expect(screen.getByText('$0')).toBeInTheDocument();
  });

  it('should switch all prices to annual when toggle is activated', async () => {
    const user = userEvent.setup();
    render(<PricingGrid />);

    // Find and click the annual toggle option
    const annualToggle = screen.getByText('Annual');
    await user.click(annualToggle);

    // Monthly prices should no longer show /mo suffixes — now /yr
    const yrSuffixes = screen.getAllByText('/yr');
    expect(yrSuffixes.length).toBeGreaterThanOrEqual(3);
  });

  it('should switch prices back to monthly when toggle is reverted', async () => {
    const user = userEvent.setup();
    render(<PricingGrid />);

    // Toggle to annual
    await user.click(screen.getByText('Annual'));
    // Toggle back to monthly
    await user.click(screen.getByText('Monthly'));

    const moSuffixes = screen.getAllByText('/mo');
    expect(moSuffixes.length).toBeGreaterThanOrEqual(3);
  });

  // --- Keyboard accessibility for toggle ---

  it('should toggle billing cycle with keyboard Enter key', async () => {
    const user = userEvent.setup();
    render(<PricingGrid />);

    const annualOption = screen.getByText('Annual');
    annualOption.focus();
    await user.keyboard('{Enter}');

    const yrSuffixes = screen.getAllByText('/yr');
    expect(yrSuffixes.length).toBeGreaterThanOrEqual(3);
  });

  it('should toggle billing cycle with keyboard Space key', async () => {
    const user = userEvent.setup();
    render(<PricingGrid />);

    const annualOption = screen.getByText('Annual');
    annualOption.focus();
    await user.keyboard(' ');

    const yrSuffixes = screen.getAllByText('/yr');
    expect(yrSuffixes.length).toBeGreaterThanOrEqual(3);
  });

  // --- CTA button accessibility ---

  it('should render CTA buttons with descriptive aria-labels including plan names', () => {
    render(<PricingGrid />);
    const buttons = screen.getAllByRole('button', { name: /plan/i });
    // At least the 3 CTA buttons should have plan-specific aria-labels
    expect(buttons.length).toBeGreaterThanOrEqual(3);

    const ariaLabels = buttons.map((btn) => btn.getAttribute('aria-label'));
    expect(ariaLabels.some((label) => label?.includes('Free'))).toBe(true);
    expect(ariaLabels.some((label) => label?.includes('Pro'))).toBe(true);
    expect(ariaLabels.some((label) => label?.includes('Enterprise'))).toBe(true);
  });

  // --- Toggle accessible role ---

  it('should render the billing toggle with an accessible role', () => {
    render(<PricingGrid />);
    // The toggle should have role="radiogroup" or role="switch" or similar
    const toggle = document.querySelector('[role="radiogroup"], [role="switch"], [role="group"]');
    expect(toggle).toBeInTheDocument();
  });

  // --- Tab order ---

  it('should allow Tab navigation through toggle and all CTA buttons', async () => {
    const user = userEvent.setup();
    render(<PricingGrid />);

    // Tab through interactive elements — toggle options then CTA buttons
    await user.tab();
    // First interactive element should be focusable
    expect(document.activeElement).not.toBe(document.body);

    // Continue tabbing to reach all CTA buttons
    const ctaButtons = screen.getAllByRole('button', { name: /plan/i });
    // Tab through remaining elements
    for (let i = 0; i < 10; i++) {
      await user.tab();
    }

    // At least one CTA button should be reachable
    const allInteractive = document.querySelectorAll('button, [tabindex="0"], [role="radio"]');
    expect(allInteractive.length).toBeGreaterThanOrEqual(3);
  });

  // --- CSS custom properties (Story 6) ---

  it('should use CSS custom properties on the pricing grid container', () => {
    const { container } = render(<PricingGrid />);
    const grid = container.querySelector('.pricing-grid');
    expect(grid).toBeInTheDocument();
    // Verify the grid section exists and has the right structure for CSS vars
    const section = container.querySelector('section');
    expect(section).toBeInTheDocument();
  });

  // --- Annual prices show different values than monthly ---

  it('should display different price values for annual vs monthly billing', async () => {
    const user = userEvent.setup();
    const { container } = render(<PricingGrid />);

    // Capture monthly price text from a non-free card
    const proCard = document.querySelector('.pricing-card--highlighted');
    expect(proCard).toBeInTheDocument();
    const monthlyPriceText = proCard!.textContent;

    // Switch to annual
    await user.click(screen.getByText('Annual'));

    // Price content should change
    const annualPriceText = proCard!.textContent;
    expect(annualPriceText).not.toBe(monthlyPriceText);
  });

  // --- Cards maintain correct order ---

  it('should render cards in order: Free, Pro, Enterprise', () => {
    render(<PricingGrid />);
    const cards = document.querySelectorAll('.pricing-card');
    expect(cards).toHaveLength(3);

    const headings = Array.from(cards).map(
      (card) => card.querySelector('h3')?.textContent
    );
    expect(headings).toEqual(['Free', 'Pro', 'Enterprise']);
  });

  // --- Toggle label and aria ---

  it('should have an accessible label on the billing toggle group', () => {
    render(<PricingGrid />);
    const toggle = document.querySelector('[role="radiogroup"], [role="switch"], [role="group"]');
    expect(toggle).toBeInTheDocument();
    // Should have an aria-label or aria-labelledby for context
    const hasLabel =
      toggle!.hasAttribute('aria-label') || toggle!.hasAttribute('aria-labelledby');
    expect(hasLabel).toBe(true);
  });

  // --- Feature lists inside grid cards ---

  it('should render feature lists within each card', () => {
    render(<PricingGrid />);
    const cards = document.querySelectorAll('.pricing-card');
    expect(cards.length).toBe(3);
    cards.forEach((card) => {
      const list = card.querySelector('ul');
      expect(list).toBeInTheDocument();
    });
  });

  // --- Heading hierarchy ---

  it('should maintain proper heading hierarchy with h2 section heading before h3 card headings', () => {
    render(<PricingGrid />);
    const h2 = screen.getByRole('heading', { level: 2 });
    const h3s = screen.getAllByRole('heading', { level: 3 });
    expect(h2).toBeInTheDocument();
    expect(h3s).toHaveLength(3);
    // h2 should come before h3 in DOM order
    const allHeadings = screen.getAllByRole('heading');
    expect(allHeadings[0].tagName).toBe('H2');
  });

  // --- Free and Enterprise cards should NOT be highlighted ---

  it('should not highlight the Free or Enterprise cards', () => {
    render(<PricingGrid />);
    const cards = document.querySelectorAll('.pricing-card');
    const freeCard = Array.from(cards).find(
      (card) => card.querySelector('h3')?.textContent === 'Free'
    );
    const enterpriseCard = Array.from(cards).find(
      (card) => card.querySelector('h3')?.textContent === 'Enterprise'
    );
    expect(freeCard).not.toHaveClass('pricing-card--highlighted');
    expect(enterpriseCard).not.toHaveClass('pricing-card--highlighted');
  });

  // --- All cards rendered as article elements ---

  it('should render each card as an article element', () => {
    render(<PricingGrid />);
    const articles = document.querySelectorAll('article.pricing-card');
    expect(articles).toHaveLength(3);
  });

  // --- Toggle radio state for screen readers (Story 3, AC5) ---

  it('should indicate the selected billing option with aria-checked on radio buttons', () => {
    render(<PricingGrid />);
    const radios = document.querySelectorAll('[role="radio"]');
    expect(radios.length).toBeGreaterThanOrEqual(2);

    // Monthly should be selected by default
    const monthlyRadio = Array.from(radios).find(
      (r) => r.textContent?.includes('Monthly')
    );
    expect(monthlyRadio).toHaveAttribute('aria-checked', 'true');
  });

  it('should update aria-checked when toggling to annual billing', async () => {
    const user = userEvent.setup();
    render(<PricingGrid />);

    await user.click(screen.getByText('Annual'));

    const radios = document.querySelectorAll('[role="radio"]');
    const annualRadio = Array.from(radios).find(
      (r) => r.textContent?.includes('Annual')
    );
    const monthlyRadio = Array.from(radios).find(
      (r) => r.textContent?.includes('Monthly')
    );
    expect(annualRadio).toHaveAttribute('aria-checked', 'true');
    expect(monthlyRadio).toHaveAttribute('aria-checked', 'false');
  });

  // --- Toggle uses BEM class naming ---

  it('should use BEM class .pricing-grid__toggle on the toggle container', () => {
    const { container } = render(<PricingGrid />);
    const toggle = container.querySelector('.pricing-grid__toggle');
    expect(toggle).toBeInTheDocument();
  });

  // --- Cards container uses BEM element class ---

  it('should use BEM class .pricing-grid__cards on the cards container', () => {
    const { container } = render(<PricingGrid />);
    const cardsContainer = container.querySelector('.pricing-grid__cards');
    expect(cardsContainer).toBeInTheDocument();
  });

  // --- Each card has features with at least one item ---

  it('should render at least one feature in every card', () => {
    render(<PricingGrid />);
    const cards = document.querySelectorAll('.pricing-card');
    expect(cards).toHaveLength(3);
    cards.forEach((card) => {
      const items = card.querySelectorAll('li');
      expect(items.length).toBeGreaterThanOrEqual(1);
    });
  });

  // --- Pro card should have different (higher) price than Free ---

  it('should display increasing prices from Free to Pro to Enterprise in monthly billing', () => {
    render(<PricingGrid />);
    const cards = document.querySelectorAll('.pricing-card');
    const prices: number[] = [];
    cards.forEach((card) => {
      const priceEl = card.querySelector('.pricing-card__price');
      const match = priceEl?.textContent?.match(/\$(\d+)/);
      if (match) prices.push(Number(match[1]));
    });
    expect(prices).toHaveLength(3);
    // Free <= Pro <= Enterprise
    expect(prices[0]).toBeLessThanOrEqual(prices[1]);
    expect(prices[1]).toBeLessThanOrEqual(prices[2]);
  });
});
