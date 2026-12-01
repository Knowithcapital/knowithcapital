import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { SITE_URL } from '@/lib/site';

// Rebuilt at most once an hour
export const revalidate = 3600;

const PAGES: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/approach', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/services', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/why-choose-us', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/market-concentration', priority: 0.9, changeFrequency: 'daily' },
  { path: '/insights', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/insights/quarterly-results', priority: 0.8, changeFrequency: 'daily' },
  { path: '/calculators', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/games', priority: 0.4, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/forms', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/disclosures', priority: 0.3, changeFrequency: 'monthly' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = PAGES.map(p => ({
    url: `${SITE_URL}${p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  try {
    const insights = await prisma.insight.findMany({
      where: { isActive: true },
      select: { id: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
      take: 500,
    });
    for (const i of insights) {
      entries.push({ url: `${SITE_URL}/insights/${i.id}`, lastModified: i.updatedAt, changeFrequency: 'monthly', priority: 0.6 });
    }
  } catch (error) {
    console.error('[Sitemap] Could not list insights:', (error as Error).message);
  }
  return entries;
}
