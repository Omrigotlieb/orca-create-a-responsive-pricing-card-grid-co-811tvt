// Stub file — TDD Red phase
// Implementation will be added in the Green phase

export interface PricingCardProps {
  title: string;
  monthlyPrice: number;
  annualPrice: number;
  billingCycle: 'monthly' | 'annual';
  features: string[];
  ctaText: string;
  highlighted?: boolean;
  onCtaClick?: () => void;
}

export function PricingCard(_props: PricingCardProps) {
  // TODO: implement
  return null;
}

export function PricingGrid() {
  // TODO: implement
  return null;
}
