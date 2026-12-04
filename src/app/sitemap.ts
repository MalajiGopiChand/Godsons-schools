import type { MetadataRoute } from 'next';
import { getPublishedContent } from '@/lib/cms/public';
import { allPages, siteUrl } from '@/lib/content';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cms = await getPublishedContent();
  return [
    '/',
    ...new Set([
      ...allPages.map((p) => p.route),
      ...cms.extraAlbums.map((a) => '/gallery/albums/' + a.slug),
    ]),
  ]
    .filter((r) => r !== '/search' && cms.metadata[r]?.visible !== false)
    .map((route) => ({
      url: siteUrl() + route,
      changeFrequency: route === '/' ? 'monthly' : 'yearly',
      priority: route === '/' ? 1 : route.split('/').length === 2 ? 0.8 : 0.6,
    }));
}
