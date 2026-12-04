import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { randomUUID } from 'node:crypto';
import { requireAdmin, authorizeMutation } from '@/lib/cms/auth';
import { readDocument, mutateDocument, CmsError, audit, cloudStorage } from '@/lib/cms/store';
import { validateContent } from '@/lib/cms/validation';
import { defaultContent, seededPages } from '@/lib/cms/defaults';
import { content } from '@/lib/content';
export async function GET() {
  try {
    const session = await requireAdmin();
    const doc = (await readDocument())!.document;
    return NextResponse.json(
      {
        session,
        revision: doc.contentRevision,
        draft: doc.draft,
        published: doc.published,
        pages: seededPages(),
        history: doc.history.map((h) => ({ id: h.id, date: h.date })),
        audit: doc.audit,
        enquiries: doc.enquiries,
        storage: cloudStorage() ? 'Vercel private storage' : 'Local persistent storage',
        counts: {
          photographs:
            content.gallery.length + doc.media.filter((a) => a.type.startsWith('image/')).length,
          documents: content.documents.length + doc.draft.extraDocuments.length,
          albums:
            content.albums.length +
            doc.draft.extraAlbums.filter((a) => !content.albums.some((x) => x.slug === a.slug))
              .length,
        },
        albums: content.albums.map((a) => ({ slug: a.slug, title: a.title, images: a.images })),
        defaults: defaultContent(),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof CmsError ? error.message : 'Content could not be loaded.' },
      { status: error instanceof CmsError ? error.status : 503 },
    );
  }
}
export async function PUT(request: Request) {
  try {
    await authorizeMutation(request);
    if (Number(request.headers.get('content-length') || 0) > 2500000)
      throw new CmsError('Content is too large.', 413);
    const raw = await request.text();
    if (raw.length > 2500000) throw new CmsError('Content is too large.', 413);
    const body = JSON.parse(raw);
    const draft = validateContent(body.content);
    const revision = Number(body.revision);
    if (!Number.isSafeInteger(revision)) throw new CmsError('Reload the latest content.');
    const next = await mutateDocument((doc) => {
      doc.draft = draft;
      doc.contentRevision++;
      audit(doc, 'Draft content saved');
      return doc.contentRevision;
    }, revision);
    return NextResponse.json({ ok: true, revision: next });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof CmsError
            ? error.message
            : 'Content could not be saved. Please try again.',
      },
      { status: error instanceof CmsError ? error.status : 400 },
    );
  }
}
export async function POST(request: Request) {
  try {
    await authorizeMutation(request);
    const body = await request.json();
    let changed = false;
    const revision = await mutateDocument((doc) => {
      if (body.action === 'publish') {
        doc.history.unshift({
          id: randomUUID(),
          date: new Date().toISOString(),
          content: structuredClone(doc.published),
        });
        doc.history = doc.history.slice(0, 5);
        doc.published = validateContent(doc.draft);
        audit(doc, 'Website changes published');
        changed = true;
      } else if (body.action === 'restore') {
        const version = doc.history.find((h) => h.id === body.id);
        if (!version) throw new CmsError('That backup is unavailable.', 404);
        doc.draft = structuredClone(version.content);
        audit(doc, 'Saved version restored to draft');
      } else if (body.action === 'reset-page') {
        const route = String(body.route || '');
        for (const key of Object.keys(doc.draft.fields))
          if (key.split('|')[1] === route) delete doc.draft.fields[key];
        const original = defaultContent().metadata[route];
        if (original) doc.draft.metadata[route] = original;
        audit(doc, 'Page defaults restored: ' + route);
      } else if (body.action === 'enquiry') {
        const item = doc.enquiries.find((e) => e.id === body.id);
        if (!item) throw new CmsError('Enquiry not found.', 404);
        if (!['new', 'contacted', 'closed'].includes(body.status))
          throw new CmsError('Choose a valid enquiry status.');
        item.status = body.status;
        audit(doc, 'Enquiry status updated');
      } else throw new CmsError('Choose a valid action.');
      doc.contentRevision++;
      return doc.contentRevision;
    }, Number(body.revision));
    if (changed) {
      revalidateTag('school-cms', { expire: 0 });
      revalidatePath('/', 'layout');
      revalidatePath('/sitemap.xml');
    }
    return NextResponse.json({ ok: true, revision });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof CmsError ? error.message : 'The change could not be completed.' },
      { status: error instanceof CmsError ? error.status : 400 },
    );
  }
}
