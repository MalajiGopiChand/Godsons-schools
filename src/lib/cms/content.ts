import type { PublicCms } from './types';
import school from '@/data/school.json';
export function publicSchool(cms: PublicCms) {
  const hidden = new Set(cms.hiddenMedia);
  const albums = school.albums.map((a) => ({
    ...a,
    title: cms.extraAlbums.find((x) => x.slug === a.slug)?.title || a.title,
    images: [
      ...new Set([...a.images, ...(cms.extraAlbums.find((x) => x.slug === a.slug)?.images || [])]),
    ].filter((src) => !hidden.has(src)),
  }));
  for (const album of cms.extraAlbums)
    if (!albums.some((a) => a.slug === album.slug))
      albums.push({ ...album, source: '', images: album.images.filter((src) => !hidden.has(src)) });
  const gallery = school.gallery.filter((im) => !hidden.has(im.src));
  for (const album of albums)
    for (const src of album.images)
      if (!gallery.some((im) => im.src === src))
        gallery.push({
          src,
          alt: album.title + ' — Godson Public School',
          album: album.title,
          width: 1600,
          height: 1000,
        });
  return {
    ...school,
    albums,
    gallery,
    documents: [
      ...school.documents,
      ...cms.extraDocuments.map((d) => ({ ...d, available: true, source: d.href })),
    ].filter((d) => !hidden.has(d.href)),
  };
}
