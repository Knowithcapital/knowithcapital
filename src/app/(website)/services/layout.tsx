import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Services | Knowith Capital',
  description: 'Mutual fund advisory, portfolio management support, direct equity and NRI solutions from Knowith Capital.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
