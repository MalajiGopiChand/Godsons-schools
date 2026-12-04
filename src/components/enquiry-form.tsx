'use client';
import { CmsElement, useCms } from '@/components/cms/managed';

import { useEffect, useId, useRef, useState } from 'react';
import { Mail, CheckCircle2, LoaderCircle } from 'lucide-react';
import { CmsLink as Link } from '@/components/cms/managed';
import { isValidPhone } from '@/lib/phone';

type Errors = Record<string, string>;
export function EnquiryForm({
  online = false,
  kind = 'admission',
}: {
  online?: boolean;
  kind?: 'admission' | 'contact' | 'visit';
}) {
  const { schoolInfo } = useCms().data.collections;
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
        'mailto:' +
          schoolInfo.email +
          '?subject=' +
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
        'Your enquiry has been received in the school’s private inbox. The school will contact you. Admission and visits are subject to school confirmation.',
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
      <CmsElement as="div" cmsScope="forms" className="enquiry-success" role="status">
        <CheckCircle2 size={45} />
        <CmsElement as="h2" cmsScope="forms">
          Thank you for getting in touch.
        </CmsElement>
        <CmsElement as="p" cmsScope="forms">
          {status}
        </CmsElement>
        <Link cmsScope="forms" prefetch={false} href="/" className="button button-blue">
          Back to school home
        </Link>
      </CmsElement>
    );
  const field = (
    name: string,
    label: string,
    type = 'text',
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <CmsElement as="label" cmsScope="forms" className="form-field" key={name}>
      <CmsElement as="span" cmsScope="forms" id={formId + '-' + name + '-label'}>
        {label}{' '}
        <CmsElement as="small" cmsScope="forms" aria-hidden="true">
          *
        </CmsElement>
      </CmsElement>
      <CmsElement
        as="input"
        cmsScope="forms"
        aria-labelledby={formId + '-' + name + '-label'}
        name={name}
        type={type}
        required
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? formId + '-' + name + '-error' : undefined}
        {...props}
      />
      {errors[name] ? (
        <CmsElement
          as="span"
          cmsScope="forms"
          id={formId + '-' + name + '-error'}
          className="field-error"
        >
          {errors[name]}
        </CmsElement>
      ) : null}
    </CmsElement>
  );
  return (
    <CmsElement
      as="form"
      cmsScope="forms"
      method="post"
      action="/api/enquiries"
      className="enquiry-form"
      ref={form}
      onSubmit={submit}
      noValidate
    >
      <CmsElement as="span" cmsScope="forms" className="eyebrow">
        {kind === 'visit'
          ? 'PLAN A CAMPUS VISIT'
          : kind === 'contact'
            ? 'WE’RE HERE TO HELP'
            : 'LET’S TALK ABOUT YOUR NEXT CHAPTER'}
      </CmsElement>
      <CmsElement as="h2" cmsScope="forms">
        {kind === 'visit'
          ? 'Come and meet us.'
          : kind === 'contact'
            ? 'Send us a message.'
            : 'Begin your Godson journey.'}
      </CmsElement>
      <CmsElement as="p" cmsScope="forms">
        {online
          ? 'Share a few details and the school office will get back to you.'
          : 'Complete your details to prepare an email to the school office. You will review and send it from your email app.'}
      </CmsElement>
      <CmsElement as="div" cmsScope="forms" className="form-grid">
        {field('name', 'Parent / guardian name', 'text', { autoComplete: 'name', maxLength: 100 })}
        {field('phone', 'Contact number', 'tel', { autoComplete: 'tel', maxLength: 20 })}
        {field('email', 'Email address', 'email', { autoComplete: 'email', maxLength: 200 })}
        {kind === 'admission' ? (
          <CmsElement as="label" cmsScope="forms" className="form-field">
            <CmsElement as="span" cmsScope="forms">
              Class seeking admission{' '}
              <CmsElement as="small" cmsScope="forms" aria-hidden="true">
                *
              </CmsElement>
            </CmsElement>
            <CmsElement
              as="select"
              cmsScope="forms"
              name="className"
              defaultValue=""
              required
              aria-invalid={!!errors.className}
              aria-describedby={errors.className ? formId + '-className-error' : undefined}
            >
              <CmsElement as="option" cmsScope="forms" value="" disabled>
                Select a class
              </CmsElement>
              {[
                'Pre-KG',
                'Junior KG',
                'Senior KG',
                ...Array.from({ length: 12 }, (_, i) => 'Class ' + (i + 1)),
              ].map((c) => (
                <CmsElement as="option" cmsScope="forms" key={c}>
                  {c}
                </CmsElement>
              ))}
            </CmsElement>
            {errors.className ? (
              <CmsElement
                as="span"
                cmsScope="forms"
                className="field-error"
                id={formId + '-className-error'}
              >
                {errors.className}
              </CmsElement>
            ) : null}
          </CmsElement>
        ) : kind === 'contact' ? (
          field('subject', 'Subject', 'text', { maxLength: 150 })
        ) : null}
        {kind === 'admission' ? (
          <CmsElement as="label" cmsScope="forms" className="form-field">
            <CmsElement as="span" cmsScope="forms">
              Academic year{' '}
              <CmsElement as="small" cmsScope="forms" aria-hidden="true">
                *
              </CmsElement>
            </CmsElement>
            <CmsElement
              as="select"
              cmsScope="forms"
              name="year"
              defaultValue={schoolInfo.admissionYear}
            >
              <CmsElement as="option" cmsScope="forms">
                {schoolInfo.admissionYear}
              </CmsElement>
              <CmsElement as="option" cmsScope="forms">
                Other / please advise
              </CmsElement>
            </CmsElement>
          </CmsElement>
        ) : null}
        {kind === 'visit' ? (
          <>
            {field('visitDate', 'Preferred visit date', 'date')}
            <CmsElement as="label" cmsScope="forms" className="form-field">
              <CmsElement as="span" cmsScope="forms">
                Preferred time
              </CmsElement>
              <CmsElement as="select" cmsScope="forms" name="visitTime">
                <CmsElement as="option" cmsScope="forms">
                  School office to advise
                </CmsElement>
                <CmsElement as="option" cmsScope="forms">
                  Morning
                </CmsElement>
                <CmsElement as="option" cmsScope="forms">
                  Afternoon
                </CmsElement>
              </CmsElement>
            </CmsElement>
          </>
        ) : null}
        <CmsElement as="label" cmsScope="forms" className="form-field">
          <CmsElement as="span" cmsScope="forms">
            Preferred contact method
          </CmsElement>
          <CmsElement as="select" cmsScope="forms" name="contactMethod">
            <CmsElement as="option" cmsScope="forms">
              Phone
            </CmsElement>
            <CmsElement as="option" cmsScope="forms">
              Email
            </CmsElement>
          </CmsElement>
        </CmsElement>
        <CmsElement as="label" cmsScope="forms" className="form-field full">
          <CmsElement as="span" cmsScope="forms">
            Your message{' '}
            <CmsElement as="small" cmsScope="forms" aria-hidden="true">
              *
            </CmsElement>
          </CmsElement>
          <CmsElement
            as="textarea"
            cmsScope="forms"
            name="message"
            rows={4}
            maxLength={3000}
            required
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? formId + '-message-error' : undefined}
            placeholder="Tell us how we can help. Please do not include sensitive student records."
          />
          {errors.message ? (
            <CmsElement
              as="span"
              cmsScope="forms"
              className="field-error"
              id={formId + '-message-error'}
            >
              {errors.message}
            </CmsElement>
          ) : null}
        </CmsElement>
      </CmsElement>
      <CmsElement as="label" cmsScope="forms" className="honeypot" aria-hidden="true">
        Website
        <CmsElement as="input" cmsScope="forms" name="website" tabIndex={-1} autoComplete="off" />
      </CmsElement>
      <CmsElement as="label" cmsScope="forms" className="consent">
        <CmsElement
          as="input"
          cmsScope="forms"
          type="checkbox"
          name="consent"
          required
          aria-invalid={!!errors.consent}
          aria-describedby={errors.consent ? formId + '-consent-error' : undefined}
        />
        <CmsElement as="span" cmsScope="forms">
          I agree that Godson Public School may contact me about this enquiry. I have read the{' '}
          <Link cmsScope="forms" prefetch={false} href="/privacy-policy">
            privacy information
          </Link>
          .
        </CmsElement>
      </CmsElement>
      {errors.consent ? (
        <CmsElement as="p" cmsScope="forms" className="field-error" id={formId + '-consent-error'}>
          {errors.consent}
        </CmsElement>
      ) : null}
      <CmsElement
        as="button"
        cmsScope="forms"
        type="submit"
        disabled={busy}
        className="button button-blue"
      >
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
      </CmsElement>
      <CmsElement as="p" cmsScope="forms" className="form-note">
        {kind === 'visit'
          ? 'Visit dates and times are requests and require confirmation from the school.'
          : 'This is an enquiry. Admission is subject to the school’s admission procedure and availability.'}
      </CmsElement>
      {status ? (
        <CmsElement as="div" cmsScope="forms" className="form-status" role="status">
          <CmsElement as="p" cmsScope="forms">
            {status}
          </CmsElement>
          {draft ? (
            <CmsElement as="a" cmsScope="forms" className="button button-blue" href={draft}>
              <Mail size={18} />
              Open email draft
            </CmsElement>
          ) : null}
        </CmsElement>
      ) : null}
    </CmsElement>
  );
}
