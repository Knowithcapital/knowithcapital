import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { FORM_CATEGORIES } from '@/lib/site';
import styles from './page.module.css';

// Managed in Admin → Forms; refreshed every minute
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Forms | Knowith Capital',
  description: 'KYC, transfer, transmission and transaction forms you can download and send to us.',
};

const GROUP_NOTES: Record<string, string> = {
  KYC: 'Know-your-customer forms for new investors.',
  Transfer: 'Move your holdings from another distributor or account.',
  Transmission: 'Transfer holdings to a nominee or legal heir.',
  Transaction: 'Common forms for purchases, redemptions and changes to your details.',
};

export default async function FormsPage() {
  let forms: { id: string; title: string; description: string | null; category: string; fileName: string }[] = [];
  try {
    forms = await prisma.siteForm.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: { id: true, title: true, description: true, category: true, fileName: true },
    });
  } catch (error) {
    console.error('[Forms] Could not load forms:', (error as Error).message);
  }

  const groups = FORM_CATEGORIES.map(c => ({ category: c, items: forms.filter(f => f.category === c) })).filter(g => g.items.length > 0);

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className="eyebrow">Investor Resources</div>
        <h1 className={styles.title}>Forms</h1>
        <p className={styles.sub}>Download the form you need, fill it in and send it to us. If you are unsure which one applies, we will guide you.</p>

        {groups.length === 0 ? (
          <p className={styles.empty}>
            Our forms are being added. In the meantime, <Link href="/contact">get in touch</Link> and we will send you the one you need.
          </p>
        ) : (
          groups.map(g => (
            <section key={g.category} className={styles.group}>
              <h2>{g.category}</h2>
              {GROUP_NOTES[g.category] && <p className={styles.note}>{GROUP_NOTES[g.category]}</p>}
              <ul className={styles.list}>
                {g.items.map(f => (
                  <li key={f.id}>
                    <div>
                      <div className={styles.formTitle}>{f.title}</div>
                      {f.description && <div className={styles.formDesc}>{f.description}</div>}
                    </div>
                    <a href={`/api/v1/forms/${f.id}/file`} className={styles.download} download>Download</a>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </main>
      <Footer />
    </>
  );
}
