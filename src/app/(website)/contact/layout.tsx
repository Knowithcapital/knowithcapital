import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact | Knowith Capital',
  description: 'Book a confidential consultation with Knowith Capital, a mutual fund distributor based in Udaipur, Rajasthan.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
