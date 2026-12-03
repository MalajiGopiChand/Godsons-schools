'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Mail, CheckCircle2, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { isValidPhone } from '@/lib/phone';

type Errors = Record<string, string>;
export function EnquiryForm({
  online = false,
  kind = 'admission',
}: {
  online?: boolean;
  kind?: 'admission' | 'contact' | 'visit';
}) {
  const formId = useId();
  const form = useRef<HTMLFormElement>(null);
  const started = useRef(0);
  const requestId = useRef<string | null>(null);
  useEffect(() => {
    started.current = Date.now();
  }, []);
  const [errors, setErrors] = useState<Errors>({}),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(''),
    [sent, setSent] = useState(false),
    [draft, setDraft] = useState('');
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || sent) return;
    setStatus('');
    setDraft('');
    const fd = new FormData(event.currentTarget);
    const values = Object.fromEntries(fd.entries());
    const next: Errors = {};
    if (String(values.name || '').trim().length < 2) next.name = 'Please enter your name.';
    if (!isValidPhone(String(values.phone || '')))
      next.phone = 'Please enter a valid contact number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(values.email || '')))
      next.email = 'Please enter a valid email address.';
    if (String(values.message || '').trim().length < 10)
      next.message = 'Please enter a message of at least 10 characters.';
    if (values.consent !== 'on') next.consent = 'Please confirm your consent to be contacted.';
    if (kind === 'admission' && !values.className)
      next.className = 'Please select the class you are enquiring about.';
    if (kind === 'visit' && !values.visitDate) next.visitDate = 'Please choose a preferred date.';
    if (kind === 'contact' && !String(values.subject || '').trim())
      next.subject = 'Please enter a subject.';
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    if (!online) {
      const body = [
        'Godson Public School — ' + kind + ' enquiry',
        'Name: ' + values.name,
        'Phone: ' + values.phone,
        'Email: ' + values.email,
        values.className ? 'Class: ' + values.className : '',
        values.year ? 'Academic year: ' + values.year : '',
        values.visitDate
          ? 'Preferred visit: ' + values.visitDate + ' ' + (values.visitTime || '')
          : '',
        values.subject ? 'Subject: ' + values.subject : '',
        'Preferred contact: ' + values.contactMethod,
        '',
        'Message:',
        String(values.message),
        '',
        'I consent to the school contacting me about this enquiry.',
      ]
        .filter(Boolean)
        .join('\n');
      setDraft(
        'mailto:godsonschoolcbse@gmail.com?subject=' +
          encodeURIComponent('Website ' + kind + ' enquiry — ' + values.name) +
          '&body=' +
          encodeURIComponent(body),
      );
      setStatus(
        'Your email draft is ready. Open it below and send it from your email app. Your enquiry has not been submitted yet.',
      );
      return;
    }
    setBusy(true);
    try {
      if (!requestId.current) requestId.current = crypto.randomUUID();
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          kind,
          consent: true,
          startedAt: started.current,
          requestId: requestId.current,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus(
          result.error || 'Your enquiry could not be sent. Please call the school or email us.',
        );
        return;
      }
      setSent(true);
      setStatus(
        'Your enquiry has been sent to the school’s email service. The school will contact you. Admission and visits are subject to school confirmation.',
      );
    } catch {
      setStatus(
        'We could not connect. Your enquiry has not been sent. Please call 044 25656611 or email the school.',
      );
    } finally {
      setBusy(false);
    }
  }
  if (sent)
    return (
      <div className="enquiry-success" role="status">
        <CheckCircle2 size={45} />
        <h2>Thank you for getting in touch.</h2>
        <p>{status}</p>
        <Link prefetch={false} href="/" className="button button-blue">
          Back to school home
        </Link>
      </div>
    );
  const field = (
    name: string,
    label: string,
    type = 'text',
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <label className="form-field" key={name}>
      <span id={formId + '-' + name + '-label'}>
        {label} <small aria-hidden="true">*</small>
      </span>
      <input
        aria-labelledby={formId + '-' + name + '-label'}
        name={name}
        type={type}
        required
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? formId + '-' + name + '-error' : undefined}
        {...props}
      />
      {errors[name] ? (
        <span id={formId + '-' + name + '-error'} className="field-error">
          {errors[name]}
        </span>
      ) : null}
    </label>
  );
  return (
    <form
      method="post"
      action="/api/enquiries"
      className="enquiry-form"
      ref={form}
      onSubmit={submit}
      noValidate
    >
      <span className="eyebrow">
        {kind === 'visit'
          ? 'PLAN A CAMPUS VISIT'
          : kind === 'contact'
            ? 'WE’RE HERE TO HELP'
            : 'LET’S TALK ABOUT YOUR NEXT CHAPTER'}
      </span>
      <h2>
        {kind === 'visit'
          ? 'Come and meet us.'
          : kind === 'contact'
            ? 'Send us a message.'
            : 'Begin your Godson journey.'}
      </h2>
      <p>
        {online
          ? 'Share a few details and the school office will get back to you.'
          : 'Complete your details to prepare an email to the school office. You will review and send it from your email app.'}
      </p>
      <div className="form-grid">
        {field('name', 'Parent / guardian name', 'text', { autoComplete: 'name', maxLength: 100 })}
        {field('phone', 'Contact number', 'tel', { autoComplete: 'tel', maxLength: 20 })}
        {field('email', 'Email address', 'email', { autoComplete: 'email', maxLength: 200 })}
        {kind === 'admission' ? (
          <label className="form-field">
            <span>
              Class seeking admission <small aria-hidden="true">*</small>
            </span>
            <select
              name="className"
              defaultValue=""
              required
              aria-invalid={!!errors.className}
              aria-describedby={errors.className ? formId + '-className-error' : undefined}
            >
              <option value="" disabled>
                Select a class
              </option>
              {[
                'Pre-KG',
                'Junior KG',
                'Senior KG',
                ...Array.from({ length: 12 }, (_, i) => 'Class ' + (i + 1)),
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            {errors.className ? (
              <span className="field-error" id={formId + '-className-error'}>
                {errors.className}
              </span>
            ) : null}
          </label>
        ) : kind === 'contact' ? (
          field('subject', 'Subject', 'text', { maxLength: 150 })
        ) : null}
        {kind === 'admission' ? (
          <label className="form-field">
            <span>
              Academic year <small aria-hidden="true">*</small>
            </span>
            <select name="year" defaultValue="2026–2027">
              <option>2026–2027</option>
              <option>Other / please advise</option>
            </select>
          </label>
        ) : null}
        {kind === 'visit' ? (
          <>
            {field('visitDate', 'Preferred visit date', 'date')}
            <label className="form-field">
              <span>Preferred time</span>
              <select name="visitTime">
                <option>School office to advise</option>
                <option>Morning</option>
                <option>Afternoon</option>
              </select>
            </label>
          </>
        ) : null}
        <label className="form-field">
          <span>Preferred contact method</span>
          <select name="contactMethod">
            <option>Phone</option>
            <option>Email</option>
          </select>
        </label>
        <label className="form-field full">
          <span>
            Your message <small aria-hidden="true">*</small>
          </span>
          <textarea
            name="message"
            rows={4}
            maxLength={3000}
            required
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? formId + '-message-error' : undefined}
            placeholder="Tell us how we can help. Please do not include sensitive student records."
          />
          {errors.message ? (
            <span className="field-error" id={formId + '-message-error'}>
              {errors.message}
            </span>
          ) : null}
        </label>
      </div>
      <label className="honeypot" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="consent">
        <input
          type="checkbox"
          name="consent"
          required
          aria-invalid={!!errors.consent}
          aria-describedby={errors.consent ? formId + '-consent-error' : undefined}
        />
        <span>
          I agree that Godson Public School may contact me about this enquiry. I have read the{' '}
          <Link prefetch={false} href="/privacy-policy">
            privacy information
          </Link>
          .
        </span>
      </label>
      {errors.consent ? (
        <p className="field-error" id={formId + '-consent-error'}>
          {errors.consent}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="button button-blue">
        {busy ? (
          <>
            <LoaderCircle className="spin" size={18} />
            Sending…
          </>
        ) : online ? (
          'Send enquiry'
        ) : (
          'Prepare email enquiry'
        )}
      </button>
      <p className="form-note">
        {kind === 'visit'
          ? 'Visit dates and times are requests and require confirmation from the school.'
          : 'This is an enquiry. Admission is subject to the school’s admission procedure and availability.'}
      </p>
      {status ? (
        <div className="form-status" role="status">
          <p>{status}</p>
          {draft ? (
            <a className="button button-blue" href={draft}>
              <Mail size={18} />
              Open email draft
            </a>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
