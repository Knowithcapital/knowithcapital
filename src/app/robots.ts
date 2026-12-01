import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Keep the staff and member areas, and the data APIs, out of search results
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin', '/api/', '/login',
          '/advisor', '/health', '/news', '/portfolio', '/sip', '/support', '/tax', '/my-portfolio',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
