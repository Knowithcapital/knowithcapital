import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sign in | Knowith Capital', robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
