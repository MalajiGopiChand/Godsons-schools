import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readDocument, CmsError, audit, mutateDocument, storageReady } from '@/lib/cms/store';
import {
  passwordMatches,
  issueSession,
  rateLimit,
  requireOrigin,
  SESSION_COOKIE,
} from '@/lib/cms/auth';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    requireOrigin(request);
    if (!storageReady())
      throw new CmsError(
        'Connect this Vercel project to its private Blob storage before signing in.',
        503,
      );
    if (Number(request.headers.get('content-length') || 0) > 2000)
      throw new CmsError('Invalid sign-in request.');
    const body = z
      .object({ email: z.email().max(200), password: z.string().min(1).max(128) })
      .safeParse(await request.json());
    if (!body.success) throw new CmsError('Enter your email and password.');
    const ip =
      request.headers.get('x-vercel-forwarded-for') ||
      request.headers.get('x-forwarded-for') ||
      'local';
    await rateLimit('login', ip, 8, 15 * 60 * 1000);
    const state = (await readDocument(true))!.document;
    const matches = await passwordMatches(body.data.password, state.auth.passwordHash);
    if (body.data.email.toLowerCase() !== state.auth.email.toLowerCase() || !matches)
      throw new CmsError('Email or password is incorrect.', 401);
    await mutateDocument((doc) => audit(doc, 'Administrator signed in'));
    const token = await issueSession(state);
    const response = NextResponse.json({
      ok: true,
      mustChangePassword: state.auth.mustChangePassword,
    });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: new URL(request.url).protocol === 'https:',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 3600,
    });
    response.cookies.set('godson_cms_preview', '1', {
      httpOnly: true,
      secure: new URL(request.url).protocol === 'https:',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 3600,
    });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof CmsError
            ? error.message
            : 'Sign-in is temporarily unavailable. Please try again.',
      },
      { status: error instanceof CmsError ? error.status : 503 },
    );
  }
}
