import type { Metadata } from 'next';
import LegalView from '@/components/LegalView';

// Edited by the client in Admin → Legal Pages; refreshed every minute
export const revalidate = 60;

export const metadata: Metadata = { title: 'Disclosures | Knowith Capital' };

export default function Page() {
  return <LegalView slug="disclosures" />;
}
