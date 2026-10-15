import type { MetadataRoute } from 'next';
import {
  SITE_NAME,
  SITE_DEFAULT_DESCRIPTION,
} from '@/lib/constants/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — AI Jobs & Career Learning`,
    short_name: SITE_NAME,
    description: SITE_DEFAULT_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0a0a0a',
    icons: [
      {
        src: '/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/Logoicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
