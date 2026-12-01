import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Calculators | Knowith Capital',
  description: 'SIP, step-up SIP, lump sum, SWP, EMI, FIRE and early loan closure calculators.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
