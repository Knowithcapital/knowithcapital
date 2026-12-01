import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Approach | Knowith Capital',
  description: 'How Knowith Capital plans, selects and reviews mutual fund portfolios for families and NRIs, from Udaipur.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
