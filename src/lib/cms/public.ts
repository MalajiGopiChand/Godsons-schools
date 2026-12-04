import 'server-only';
import { unstable_cache } from 'next/cache';
import { defaultContent } from './defaults';
import { readDocument, storageReady } from './store';
import { cookies } from 'next/headers';
import { sessionFor } from './auth';
export const getPublishedContent = unstable_cache(
  async () => {
    if (!storageReady()) return defaultContent();
    const state = await readDocument();
    return state?.document.published || defaultContent();
  },
  ['godson-public-cms-v1'],
  { tags: ['school-cms'], revalidate: 60 },
);

export async function getVisibleContent() {
  const jar = await cookies();
  if (jar.has('godson_cms_preview') && storageReady()) {
    const doc = (await readDocument())?.document;
    if (doc && (await sessionFor(doc))) return doc.draft;
  }
  return getPublishedContent();
}
