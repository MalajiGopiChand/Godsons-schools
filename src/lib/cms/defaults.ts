import school from '@/data/school.json';
import stories from '@/data/hero-stories.json';
import {
  schoolInfo,
  navigation,
  pathways,
  programmes,
  facilities,
  extraRoutes,
} from '@/lib/config';
import type { PublicCms } from './types';
export function defaultContent(): PublicCms {
  const metadata = Object.fromEntries([
    ...school.pages.map((p) => [p.route, { title: p.title, description: p.dek, visible: true }]),
    ...extraRoutes.map(([route, title]) => [
      '/' + route,
      {
        title,
        description: 'Explore ' + title + ' at Godson Public School, Chennai.',
        visible: true,
      },
    ]),
    ...school.albums.map((a) => [
      '/gallery/albums/' + a.slug,
      { title: a.title, description: a.title + ' school photographs.', visible: true },
    ]),
    [
      '/',
      {
        title: 'Godson Public School | A place to learn. A place to belong.',
        description:
          'A CBSE affiliated school in Surapet, Chennai. Discover our school, academics, admissions and campus life.',
        visible: true,
      },
    ],
  ]);
  return structuredClone({
    fields: {},
    metadata,
    collections: {
      schoolInfo,
      navigation,
      pathways,
      programmes,
      facilities,
      slides: school.hero.map((image, i) => ({ image, ...stories[i] })),
    },
    extraAlbums: [],
    extraDocuments: [],
    hiddenMedia: [],
  });
}
export function seededPages() {
  return Object.entries(defaultContent().metadata).map(([route, p]) => ({ route, ...p }));
}
