import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { LEGAL_PAGES, type LegalSlug } from '@/lib/site';
import styles from './LegalView.module.css';

type Block =
  | { kind: 'h2' | 'h3' | 'p'; text: string }
  | { kind: 'ul'; items: string[] };

/**
 * Turns the text written in Admin → Legal Pages into blocks. Plain text only, so nothing typed there can run as code:
 *   "# Heading" and "## Sub-heading", "- item" lists, and paragraphs separated by a blank line.
 */
export function parseLegalText(text: string): Block[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map(b => b.trim())
    .filter(Boolean)
    .map((block): Block => {
      if (block.startsWith('## ')) return { kind: 'h3', text: block.slice(3).trim() };
      if (block.startsWith('# ')) return { kind: 'h2', text: block.slice(2).trim() };
      const lines = block.split('\n');
      if (lines.every(l => /^\s*[-•*]\s+/.test(l))) return { kind: 'ul', items: lines.map(l => l.replace(/^\s*[-•*]\s+/, '').trim()) };
      return { kind: 'p', text: block };
    });
}

export default async function LegalView({ slug }: { slug: LegalSlug }) {
  const meta = LEGAL_PAGES.find(p => p.slug === slug)!;
  let title: string = meta.title;
  let body = '';
  let updatedAt: Date | null = null;
  try {
    const row = await prisma.legalPage.findUnique({ where: { slug } });
    if (row) { title = row.title; body = row.body; updatedAt = row.updatedAt; }
  } catch (error) {
    console.error('[Legal] Could not load page:', (error as Error).message);
  }
  const blocks = parseLegalText(body);

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className="eyebrow">Legal</div>
        <h1 className={styles.title}>{title}</h1>
        {blocks.length === 0 ? (
          <p className={styles.pending}>
            This page is being finalised. If you have a question about how we handle your information or about our terms, please{' '}
            <Link href="/contact">contact us</Link>.
          </p>
        ) : (
          <article className={styles.body}>
            {updatedAt && (
              <p className={styles.updated}>Last updated {updatedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}</p>
            )}
            {blocks.map((b, i) => {
              if (b.kind === 'h2') return <h2 key={i}>{b.text}</h2>;
              if (b.kind === 'h3') return <h3 key={i}>{b.text}</h3>;
              if (b.kind === 'ul') return <ul key={i}>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>;
              return <p key={i}>{b.text}</p>;
            })}
          </article>
        )}
      </main>
      <Footer />
    </>
  );
}
