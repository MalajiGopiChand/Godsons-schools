import { get } from '@vercel/blob';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { readDocument, cloudStorage, localRoot } from '@/lib/cms/store';
import { sessionFor } from '@/lib/cms/auth';
export const runtime = 'nodejs';
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{32}$/.test(id)) return new Response('Not found', { status: 404 });
  try {
    const doc = (await readDocument())?.document;
    const item = doc?.media.find((a) => a.id === id);
    if (!doc || !item) return new Response('Not found', { status: 404 });
    const published = JSON.stringify(doc.published).includes(item.href);
    if (!published && !(await sessionFor(doc))) return new Response('Not found', { status: 404 });
    const headers = {
      'Content-Type': item.type,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': published ? 'public, max-age=3600' : 'private, no-store',
      'Content-Disposition':
        'inline' + '; filename="' + item.name.replace(/[^\x20-\x7e]|["\r\n]/g, '') + '"',
    };
    if (cloudStorage()) {
      const blob = await get(item.path, { access: 'private' });
      if (blob?.statusCode !== 200) return new Response('Not found', { status: 404 });
      return new Response(blob.stream, { headers });
    }
    const bytes = await readFile(
      path.join(
        localRoot(),
        'media',
        id + '.' + (item.type === 'application/pdf' ? 'pdf' : 'webp'),
      ),
    );
    return new Response(new Uint8Array(bytes), { headers });
  } catch {
    return new Response('Media is temporarily unavailable', { status: 503 });
  }
}
