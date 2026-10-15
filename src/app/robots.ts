import type { MetadataRoute } from 'next';
import { SITE_URL, NOINDEX_ROUTE_PREFIXES } from '@/lib/constants/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          ...NOINDEX_ROUTE_PREFIXES,
          // Block common junk params that create duplicate content
          '/*?*sort=',
          '/*?*page=',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
