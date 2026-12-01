import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Markets | Knowith Capital',
  description: 'Global market snapshots and Indian mutual fund, ETF, SIF, AIF, Gift City and PMS performance tables.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
