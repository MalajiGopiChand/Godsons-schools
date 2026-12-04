import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  authorizeMutation,
  passwordHash,
  passwordMatches,
  issueSession,
  SESSION_COOKIE,
} from '@/lib/cms/auth';
import { readDocument, mutateDocument, audit, CmsError } from '@/lib/cms/store';
export async function POST(request: Request) {
  try {
    await authorizeMutation(request, true);
    const body = z
      .object({
        currentPassword: z.string().min(1).max(128),
        newPassword: z.string().min(10).max(128),
        email: z.email().max(200),
      })
      .safeParse(await request.json());
    if (!body.success)
      throw new CmsError('Use a valid email and a password of at least ten characters.');
    const doc = (await readDocument())!.document;
    if (!(await passwordMatches(body.data.currentPassword, doc.auth.passwordHash)))
      throw new CmsError('Your current password is incorrect.', 403);
    if (await passwordMatches(body.data.newPassword, doc.auth.passwordHash))
      throw new CmsError('Choose a different password for your account.');
    const hash = await passwordHash(body.data.newPassword);
    const updated = await mutateDocument((state) => {
      state.auth.passwordHash = hash;
      state.auth.email = body.data.email;
      state.auth.mustChangePassword = false;
      state.auth.sessionVersion++;
      audit(state, 'Administrator sign-in details changed');
      return state;
    });
    const token = await issueSession(updated);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: new URL(request.url).protocol === 'https:',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 3600,
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof CmsError ? error.message : 'Password could not be updated.' },
      { status: error instanceof CmsError ? error.status : 400 },
    );
  }
}
