import 'server-only';
import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';
import { mkdir, readFile, writeFile, rename, open } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import { INITIAL_ADMIN_EMAIL, INITIAL_PASSWORD_HASH } from './bootstrap';
import { defaultContent } from './defaults';
import type { CmsDocument } from './types';
import { coherentSnapshot } from './snapshot';

const storePath = 'school-cms/content-v1.json';
async function readCloudDocument() {
  try {
    const result = await coherentSnapshot(
      async () => {
        const blob = await get(storePath, { access: 'private', useCache: false });
        if (blob?.statusCode !== 200) return null;
        return {
          value: JSON.parse(await new Response(blob.stream).text()) as CmsDocument,
          etag: blob.blob.etag,
        };
      },
      () => head(storePath),
    );
    return result ? { document: result.value, etag: result.etag } : null;
  } catch (error) {
    if (error instanceof Error && error.message === 'Storage changed while reading.')
      throw new CmsError('Content changed during reading. Please retry.', 409);
    throw error;
  }
}
export function cloudStorage() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}
export function storageReady() {
  return cloudStorage() || !process.env.VERCEL;
}
export function localRoot() {
  const name = process.env.CMS_LOCAL_DIRECTORY || 'cms';
  if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw new Error('Use a local CMS folder name.');
  return path.join(process.cwd(), '.local', name);
}
function initial(): CmsDocument {
  return {
    schema: 1,
    revision: 0,
    contentRevision: 0,
    auth: {
      email: INITIAL_ADMIN_EMAIL,
      passwordHash: INITIAL_PASSWORD_HASH,
      secret: randomBytes(48).toString('hex'),
      sessionVersion: 1,
      mustChangePassword: true,
    },
    published: defaultContent(),
    draft: defaultContent(),
    media: [],
    enquiries: [],
    attempts: {},
    history: [],
    audit: [],
  };
}
export class CmsError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export async function readDocument(
  create = false,
): Promise<{ document: CmsDocument; etag?: string } | null> {
  if (!storageReady())
    throw new CmsError('Connect a private Vercel Blob store to enable administration.', 503);
  if (cloudStorage()) {
    const result = await readCloudDocument();
    if (result) return result;
    if (!create) return null;
    const document = initial();
    try {
      const saved = await put(storePath, JSON.stringify(document), {
        access: 'private',
        addRandomSuffix: false,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      });
      return { document, etag: saved.etag };
    } catch {
      const existing = await readCloudDocument();
      if (existing) return existing;
      throw new CmsError('Content storage could not be initialized.', 503);
    }
  }
  const file = path.join(localRoot(), 'content.json');
  try {
    return { document: JSON.parse(await readFile(file, 'utf8')) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    if (!create) return null;
    await mkdir(localRoot(), { recursive: true });
    try {
      await writeFile(file, JSON.stringify(initial()), { flag: 'wx' });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
    return { document: JSON.parse(await readFile(file, 'utf8')) };
  }
}
async function localLock() {
  await mkdir(localRoot(), { recursive: true });
  const file = path.join(localRoot(), 'write.lock');
  for (let i = 0; i < 60; i++) {
    try {
      const handle = await open(file, 'wx');
      return async () => {
        await handle.close();
        const { unlink } = await import('node:fs/promises');
        await unlink(file);
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      await new Promise((r) => setTimeout(r, 25));
    }
  }
  throw new CmsError('Another change is being saved. Please retry.', 409);
}
export async function mutateDocument<T>(
  fn: (doc: CmsDocument) => T,
  expectedRevision?: number,
): Promise<T> {
  const release = cloudStorage() ? null : await localLock();
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const current = await readDocument(true);
      if (!current) throw new CmsError('Content unavailable.', 503);
      if (expectedRevision !== undefined && current.document.contentRevision !== expectedRevision)
        throw new CmsError(
          'Another administrator has saved changes. Reload the latest version before saving.',
          409,
        );
      const result = fn(current.document);
      current.document.revision++;
      if (cloudStorage()) {
        try {
          await put(storePath, JSON.stringify(current.document), {
            access: 'private',
            addRandomSuffix: false,
            allowOverwrite: true,
            ifMatch: current.etag,
            cacheControlMaxAge: 60,
            contentType: 'application/json',
          });
        } catch (error) {
          if (error instanceof BlobPreconditionFailedError) {
            if (expectedRevision === undefined) continue;
            throw new CmsError('Another administrator saved changes. Reload before saving.', 409);
          }
          throw error;
        }
      } else {
        const temporary = path.join(localRoot(), 'content-' + randomUUID() + '.tmp');
        await writeFile(temporary, JSON.stringify(current.document));
        await rename(temporary, path.join(localRoot(), 'content.json'));
      }
      return result;
    }
    throw new CmsError('Content changed during saving. Please retry.', 409);
  } finally {
    await release?.();
  }
}
export function audit(doc: CmsDocument, action: string) {
  doc.audit.unshift({ date: new Date().toISOString(), action });
  doc.audit = doc.audit.slice(0, 150);
}
