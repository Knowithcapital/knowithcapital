import { unstable_cache } from 'next/cache';
import { generateIndianFundReport, INDIAN_MF_CACHE_TAG } from '@/lib/services/indianMutualFunds';

/** Today's date in India (the report is rebuilt once per Indian day). */
export const istDay = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

// AMFI publishes NAVs once per business day, so the computed report is cached for a day.
// The date is part of the cache key, so each new Indian day starts with an empty entry: nobody is
// ever served yesterday's numbers, and the early-morning warm-up cron (../india/warm) fills it before
// the first visitor arrives. The market-data cron also expires the tag, which forces a rebuild on demand.
const cached = unstable_cache(async (day: string) => {
  void day; // only part of the cache key
  return generateIndianFundReport();
}, ['indian-mf-report-v4'], {
  tags: [INDIAN_MF_CACHE_TAG],
  revalidate: 86400,
});

export const getIndianReport = () => cached(istDay());
