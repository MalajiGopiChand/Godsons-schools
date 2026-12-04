import 'server-only';
import { scrypt as scryptCallback, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { CmsError, readDocument, mutateDocument } from './store';
import type { CmsDocument } from './types';
import { sameOrigin } from './origin';
const scrypt = promisify(scryptCallback);
export const SESSION_COOKIE = 'godson_admin';
export async function passwordHash(password: string) {
  const salt = randomBytes(24).toString('hex');
  return salt + ':' + Buffer.from((await scrypt(password, salt, 64)) as Buffer).toString('hex');
}
export async function passwordMatches(password: string, hash: string) {
  const [salt, stored] = hash.split(':');
  if (!salt || !stored) return false;
  const actual = Buffer.from((await scrypt(password, salt, 64)) as Buffer),
    expected = Buffer.from(stored, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function issueSession(doc: CmsDocument) {
  const nonce = randomBytes(24).toString('hex');
  return new SignJWT({ version: doc.auth.sessionVersion, nonce })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer('godson-school-admin')
    .setAudience('godson-admin')
    .setExpirationTime('8h')
    .sign(new TextEncoder().encode(doc.auth.secret));
}
export async function sessionFor(doc?: CmsDocument) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const document = doc || (await readDocument())?.document;
  if (!document) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(document.auth.secret), {
      issuer: 'godson-school-admin',
      audience: 'godson-admin',
      algorithms: ['HS256'],
    });
    if (payload.version !== document.auth.sessionVersion || typeof payload.nonce !== 'string')
      return null;
    return {
      email: document.auth.email,
      csrf: payload.nonce,
      mustChangePassword: document.auth.mustChangePassword,
    };
  } catch {
    return null;
  }
}
export async function requireAdmin() {
  const session = await sessionFor();
  if (!session) throw new CmsError('Please sign in to continue.', 401);
  return session;
}
export function requireOrigin(request: Request) {
  if (!sameOrigin(request))
    throw new CmsError('This request must come from the school website.', 403);
}
export async function authorizeMutation(request: Request, allowInitial = false) {
  requireOrigin(request);
  const session = await requireAdmin();
  if (request.headers.get('x-cms-csrf') !== session.csrf)
    throw new CmsError('Reload the administration page and try again.', 403);
  if (session.mustChangePassword && !allowInitial)
    throw new CmsError('Set your own password before publishing changes.', 403);
  return session;
}
export async function rateLimit(key: string, ip: string, limit: number, period: number) {
  await mutateDocument((doc) => {
    const now = Date.now();
    doc.attempts = Object.fromEntries(
      Object.entries(doc.attempts).filter(([, v]) => v.until > now),
    );
    const hash = createHmac('sha256', doc.auth.secret)
      .update(key + ':' + ip)
      .digest('hex');
    const entry = doc.attempts[hash] || { count: 0, until: now + period };
    entry.count++;
    doc.attempts[hash] = entry;
    if (entry.count > limit)
      throw new CmsError('Too many attempts. Please wait and try again later.', 429);
  });
}
