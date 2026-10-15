import type { MetadataRoute } from 'next';
import { SITE_URL, NOINDEX_ROUTE_PREFIXES } from '@/lib/constants/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          // Protected / private areas
          ...NOINDEX_ROUTE_PREFIXES,

          // Prevent crawlers from burning budget on filter permutations.
          // The canonical URLs are still in the sitemap; these params
          // just create duplicate content variations.
          '/*?*sort=',
          '/*?*page=',
          '/*?*remote=',
          '/*?*type=',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
