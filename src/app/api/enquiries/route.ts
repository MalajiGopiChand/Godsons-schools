import { createHmac, createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { enquiryEnabled, enquirySchema, enquiryText } from '@/lib/enquiry';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin)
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
    // Vercel supplies this address. Only a short-lived HMAC is retained in the rate-limit store.
    const ip =
      request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown';
    const fingerprint = createHmac('sha256', process.env.UPSTASH_REDIS_REST_TOKEN!)
      .update(ip)
      .digest('hex');
    const script =
      "local n=redis.call('INCR',KEYS[1]);if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end;return n";
    const limit = await fetch(process.env.UPSTASH_REDIS_REST_URL!, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.UPSTASH_REDIS_REST_TOKEN,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['EVAL', script, '1', 'godson:enquiry:' + fingerprint, '600']),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    const limited = await limit.json();
    if (!limit.ok || typeof limited.result !== 'number') throw new Error('Rate limit unavailable');
    if (limited.result > 5)
      return NextResponse.json(
        { error: 'Please wait ten minutes before sending another enquiry, or call the school.' },
        { status: 429, headers: { 'Retry-After': '600' } },
      );
    const payload = {
      from: process.env.ENQUIRY_FROM_EMAIL!,
      to: ['godsonschoolcbse@gmail.com'],
      reply_to: values.email,
      subject: 'Godson website: ' + values.kind + ' enquiry',
      text: enquiryText(values),
    };
    const key = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    const delivery = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'godson-' + key,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12000),
      cache: 'no-store',
    });
    const result = await delivery.json();
    if (!delivery.ok || typeof result.id !== 'string')
      throw new Error('Email provider rejected request');
    return NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json(
      { error: 'Your enquiry could not be sent. Please call or email the school directly.' },
      { status: 502 },
    );
  }
}
