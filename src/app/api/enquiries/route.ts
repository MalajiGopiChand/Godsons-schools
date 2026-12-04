import { mutateDocument, CmsError } from '@/lib/cms/store';
import { rateLimit } from '@/lib/cms/auth';
import { sameOrigin } from '@/lib/cms/origin';
import { NextResponse } from 'next/server';
import { enquiryEnabled, enquirySchema } from '@/lib/enquiry';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && !sameOrigin(request))
    return NextResponse.json(
      { error: 'Please submit the form from this website.' },
      { status: 403 },
    );
  if (Number(request.headers.get('content-length') || 0) > 16000)
    return NextResponse.json({ error: 'Your message is too long.' }, { status: 413 });
  let raw: unknown;
  try {
    const body = await request.text();
    if (body.length > 16000)
      return NextResponse.json({ error: 'Your message is too long.' }, { status: 413 });
    raw = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: 'Please submit a valid enquiry.' }, { status: 400 });
  }
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      { error: 'Please check your details and consent before submitting.' },
      { status: 400 },
    );
  const values = parsed.data;
  if (Date.now() - values.startedAt < 2500 || values.startedAt > Date.now())
    return NextResponse.json(
      { error: 'Please take a moment to review your enquiry and try again.' },
      { status: 400 },
    );
  if (!enquiryEnabled())
    return NextResponse.json(
      {
        error:
          'Online delivery is not configured yet. Please call 044 25656611 or email godsonschoolcbse@gmail.com.',
      },
      { status: 503 },
    );
  try {
    const ip =
      request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown';
    await rateLimit('enquiry', ip, 5, 600000);
    await mutateDocument((doc) => {
      if (doc.enquiries.some((e) => e.id === values.requestId)) return;
      if (doc.enquiries.length >= 1000)
        throw new CmsError(
          'Please contact the school directly while the inbox is being reviewed.',
          503,
        );
      const { requestId, startedAt, consent, website, ...details } = values;
      void startedAt;
      void consent;
      void website;
      doc.enquiries.unshift({
        ...details,
        id: requestId,
        createdAt: new Date().toISOString(),
        status: 'new',
      });
    });
    return NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof CmsError
            ? error.message
            : 'Your enquiry could not be saved. Please call or email the school directly.',
      },
      { status: error instanceof CmsError ? error.status : 502 },
    );
  }
}
