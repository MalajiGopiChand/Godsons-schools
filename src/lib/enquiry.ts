import { z } from 'zod';
import { isValidPhone } from './phone';

const line = z
  .string()
  .trim()
  .max(200)
  .refine((s) => !/[\r\n]/.test(s), 'Use a single line.');
export const enquirySchema = z
  .object({
    name: line.pipe(z.string().min(2).max(100)),
    phone: line.refine(isValidPhone, 'Enter a valid contact number.'),
    email: z.email().max(200),
    kind: z.enum(['admission', 'contact', 'visit']),
    className: line.optional(),
    year: line.optional(),
    subject: line.optional(),
    visitDate: line.optional(),
    visitTime: line.optional(),
    contactMethod: z.enum(['Phone', 'Email']),
    message: z.string().trim().min(10).max(3000),
    consent: z.literal(true),
    website: z.string().max(0).optional(),
    startedAt: z.number().finite(),
    requestId: z.uuid(),
  })
  .superRefine((v, c) => {
    if (v.kind === 'admission' && !v.className)
      c.addIssue({ code: 'custom', path: ['className'], message: 'Choose a class.' });
    if (v.kind === 'contact' && !v.subject)
      c.addIssue({ code: 'custom', path: ['subject'], message: 'Enter a subject.' });
    if (v.kind === 'visit' && (!v.visitDate || !/^\d{4}-\d{2}-\d{2}$/.test(v.visitDate)))
      c.addIssue({ code: 'custom', path: ['visitDate'], message: 'Choose a date.' });
  });
export function enquiryEnabled() {
  return Boolean(
    process.env.RESEND_API_KEY &&
    process.env.ENQUIRY_FROM_EMAIL &&
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}
export function enquiryText(v: z.infer<typeof enquirySchema>) {
  return [
    v.kind.toUpperCase() + ' ENQUIRY',
    'Name: ' + v.name,
    'Phone: ' + v.phone,
    'Email: ' + v.email,
    v.className ? 'Class: ' + v.className : '',
    v.year ? 'Year: ' + v.year : '',
    v.subject ? 'Subject: ' + v.subject : '',
    v.visitDate ? 'Preferred visit: ' + v.visitDate + ' ' + (v.visitTime || '') : '',
    'Contact preference: ' + v.contactMethod,
    '',
    v.message,
    '',
    'Consent: Agreed to school contact about this enquiry.',
  ]
    .filter(Boolean)
    .join('\n');
}
