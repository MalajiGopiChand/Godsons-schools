import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import inventory from '../../../../../docs/asset-inventory.json';
import { requireAdmin, authorizeMutation } from '@/lib/cms/auth';
import {
  CmsError,
  readDocument,
  mutateDocument,
  cloudStorage,
  localRoot,
  audit,
} from '@/lib/cms/store';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const query = new URL(request.url).searchParams;
    const term = (query.get('q') || '').toLowerCase();
    const page = Math.max(0, Number(query.get('page') || 0));
    const kind = query.get('kind') || 'all';
    const doc = (await readDocument())!.document;
    const original = [
      ...new Map(
        inventory
          .filter(
            (a) => a.status === 'downloaded' && (a.local.endsWith('.pdf') || (a.width || 0) >= 100),
          )
          .map((a) => [
            a.local,
            {
              id: a.local,
              name: a.local.split('/').pop()!,
              href: a.local,
              type: a.local.endsWith('.pdf') ? 'application/pdf' : 'image/',
              size: a.bytes || 0,
              original: true,
            },
          ]),
      ).values(),
    ];
    const all = [
      ...doc.media.map(({ id, name, href, type, size }) => ({
        id,
        name,
        href,
        type,
        size,
        original: false,
      })),
      ...original,
    ].filter(
      (a) =>
        a.name.toLowerCase().includes(term) &&
        (kind === 'all' ||
          (kind === 'images' ? a.type.startsWith('image/') : a.type === 'application/pdf')),
    );
    return NextResponse.json(
      { items: all.slice(page * 30, page * 30 + 30), total: all.length },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Sign in to view the media library.' },
      { status: error instanceof CmsError ? error.status : 400 },
    );
  }
}
export async function POST(request: Request) {
  try {
    await authorizeMutation(request);
    if (Number(request.headers.get('content-length') || 0) > 4400000)
      throw new CmsError('Choose a file smaller than 4 MB.', 413);
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size > 4 * 1024 * 1024 || file.size === 0)
      throw new CmsError('Choose an image or PDF smaller than 4 MB.');
    const raw = Buffer.from(await file.arrayBuffer());
    const isPdf = raw.subarray(0, 5).toString() === '%PDF-';
    let bytes: Buffer, type: string, extension: string;
    if (isPdf) {
      bytes = raw;
      type = 'application/pdf';
      extension = 'pdf';
    } else {
      try {
        const photo = sharp(raw, { limitInputPixels: 25000000 }).rotate();
        const info = await photo.metadata();
        if (!['jpeg', 'png', 'webp', 'avif', 'heif'].includes(info.format || ''))
          throw new Error('Unsupported');
        bytes = await photo
          .resize({ width: 2000, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();
        type = 'image/webp';
        extension = 'webp';
      } catch {
        throw new CmsError('Use a JPG, PNG, WebP, AVIF image or an original PDF.');
      }
    }
    const id = randomBytes(16).toString('hex'),
      pathname = 'school-cms/media/' + id + '.' + extension;
    const name = file.name.replace(/[\r\n"<>]/g, '').slice(0, 120) || 'School media';
    if (cloudStorage())
      await put(pathname, bytes, { access: 'private', contentType: type, addRandomSuffix: false });
    else {
      await mkdir(path.join(localRoot(), 'media'), { recursive: true });
      await writeFile(path.join(localRoot(), 'media', id + '.' + extension), bytes);
    }
    const item = {
      id,
      name,
      href: '/api/cms/media/' + id,
      path: pathname,
      type,
      size: bytes.length,
      createdAt: new Date().toISOString(),
    };
    await mutateDocument((doc) => {
      doc.media.unshift(item);
      audit(doc, 'Media uploaded: ' + name);
    });
    return NextResponse.json({ item: { id, name, href: item.href, type, size: item.size } });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof CmsError ? error.message : 'Upload failed. Please try again.' },
      { status: error instanceof CmsError ? error.status : 400 },
    );
  }
}
