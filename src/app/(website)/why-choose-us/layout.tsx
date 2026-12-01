import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Why Choose Us | Knowith Capital',
  description: 'What to expect when you invest with Knowith Capital: structure, clarity and long-term discipline.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
