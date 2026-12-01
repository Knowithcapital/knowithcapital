import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Insights | Knowith Capital',
  description: 'Research notes, market commentary and the quarterly results tracker from Knowith Capital.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
