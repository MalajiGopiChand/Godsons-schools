import type { MetadataRoute } from 'next';
import { allPages, siteUrl } from '@/lib/content';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...new Set(allPages.map((p) => p.route))]
    .filter((r) => r !== '/search')
    .map((route) => ({
      url: siteUrl() + route,
      changeFrequency: route === '/' ? 'monthly' : 'yearly',
      priority: route === '/' ? 1 : route.split('/').length === 2 ? 0.8 : 0.6,
    }));
}
