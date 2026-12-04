import { NextResponse } from 'next/server';
import { authorizeMutation, SESSION_COOKIE } from '@/lib/cms/auth';
import { CmsError } from '@/lib/cms/store';
export async function POST(request: Request) {
  try {
    await authorizeMutation(request, true);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
    response.cookies.set('godson_cms_preview', '', { path: '/', maxAge: 0 });
    return response;
  } catch (error) {
    return NextResponse.json(
      { error: 'Please reload and try again.' },
      { status: error instanceof CmsError ? error.status : 400 },
    );
  }
}
