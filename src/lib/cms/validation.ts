import { z } from 'zod';
import sanitizeHtml from 'sanitize-html';
import { defaultContent } from './defaults';
import type { PublicCms } from './types';
import { CmsError } from './store';
function shape(value: unknown): z.ZodType {
  if (typeof value === 'string') return z.string().max(10000);
  if (typeof value === 'boolean') return z.boolean();
  if (Array.isArray(value)) return z.array(shape(value[0] ?? '')).max(1000);
  if (value && typeof value === 'object')
    return z
      .object(Object.fromEntries(Object.entries(value).map(([key, value]) => [key, shape(value)])))
      .strict();
  return z.unknown();
}
const defaults = defaultContent();
const publicSchema = z
  .object({
    fields: z.record(z.string().max(300), z.string().max(500000)),
    metadata: z.record(
      z.string().max(180),
      z.object({
        title: z.string().min(1).max(180),
        description: z.string().max(500),
        visible: z.boolean(),
      }),
    ),
    collections: shape(defaults.collections),
    extraAlbums: z
      .array(
        z.object({
          slug: z.string().regex(/^[a-z0-9-]{1,100}$/),
          title: z.string().min(1).max(160),
          images: z.array(z.string().max(500)).max(3000),
        }),
      )
      .max(1000),
    extraDocuments: z
      .array(
        z.object({
          title: z.string().min(1).max(300),
          href: z.string().max(500),
          category: z.string().max(100),
        }),
      )
      .max(1000),
    hiddenMedia: z.array(z.string().max(500)).max(5000),
  })
  .strict();
export function safeLink(value: string) {
  return (
    value === '' ||
    value.startsWith('#') ||
    (/^\/(?!\/)/.test(value) && !value.includes('\\')) ||
    /^https:\/\/[^\s<>]+$/i.test(value) ||
    /^(mailto|tel):[^\r\n<>]+$/i.test(value)
  );
}
export function safeImage(value: string) {
  return value === '' || /^\/(images\/|api\/cms\/media\/)[^\s<>\\]+$/.test(value);
}
export function cleanHtml(value: string) {
  return sanitizeHtml(value, {
    allowedTags: [
      'p',
      'br',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'strong',
      'b',
      'em',
      'i',
      'u',
      'a',
      'ul',
      'ol',
      'li',
      'blockquote',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'caption',
      'sup',
      'sub',
      'img',
      'hr',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height'],
      th: ['scope', 'colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    exclusiveFilter: (frame) => frame.tag === 'img' && !safeImage(frame.attribs.src || ''),
    transformTags: {
      a: (tag, attrs) => ({
        tagName: tag,
        attribs: { ...attrs, ...(attrs.target === '_blank' ? { rel: 'noopener noreferrer' } : {}) },
      }),
    },
  });
}
export function validateContent(value: unknown): PublicCms {
  const parsed = publicSchema.safeParse(value);
  if (!parsed.success)
    throw new CmsError('Some content fields are invalid. Please check the values and try again.');
  const result = parsed.data as PublicCms;
  if (Object.keys(result.fields).length > 6000)
    throw new CmsError('This content version has too many fields.');
  for (const [key, value] of Object.entries(result.fields)) {
    if (
      !/^[a-zA-Z0-9@_-]{1,80}\|(?:\/[^|]*|@global)\|(text|html|image|link|attribute)\|[a-z0-9]{1,30}$/.test(
        key,
      )
    )
      throw new CmsError('Invalid editable field.');
    if (key.includes('|html|')) result.fields[key] = cleanHtml(value);
    if (key.includes('|link|') && !safeLink(value))
      throw new CmsError('Use a school page, HTTPS, phone or email link.');
    if (key.includes('|image|') && !safeImage(value))
      throw new CmsError('Choose an image or document from the media library.');
  }
  for (const [route, p] of Object.entries(result.metadata)) {
    if (!/^\/[a-zA-Z0-9/-]*$/.test(route)) throw new CmsError('Invalid page address.');
    if (route === '/' && !p.visible) throw new CmsError('The homepage must stay published.');
  }
  function checkLinks(value: unknown, key = '') {
    if (typeof value === 'string' && /(?:href|directions|facebook)$/i.test(key) && !safeLink(value))
      throw new CmsError('Enter a valid website, phone or email address.');
    if (Array.isArray(value)) value.forEach((item) => checkLinks(item, key));
    else if (value && typeof value === 'object')
      Object.entries(value).forEach(([k, v]) => checkLinks(v, k));
  }
  checkLinks(result.collections);
  if (!result.collections.programmes.length || !result.collections.facilities.length)
    throw new CmsError('Keep at least one academic programme and facility.');
  for (const list of [result.collections.programmes, result.collections.facilities]) {
    if (new Set(list.map((x) => x.slug)).size !== list.length)
      throw new CmsError('Each programme or facility needs a distinct page identifier.');
    if (list.some((x) => !/^[-a-z0-9]+$/.test(x.slug)))
      throw new CmsError('Use a valid school page identifier.');
  }
  const info = result.collections.schoolInfo;
  if (!z.email().safeParse(info.email).success) throw new CmsError('Enter a valid school email.');
  for (const item of [...result.collections.navigation, ...result.collections.pathways])
    if (!safeLink(item.href)) throw new CmsError('Invalid navigation link.');
  for (const menu of result.collections.navigation)
    for (const [, href] of menu.links)
      if (!safeLink(href)) throw new CmsError('Invalid navigation destination.');
  if (result.collections.slides.length < 1 || result.collections.slides.length > 20)
    throw new CmsError('Keep between one and twenty homepage slides.');
  for (const item of [
    ...result.collections.slides,
    ...result.collections.programmes,
    ...result.collections.facilities,
  ])
    if (!safeImage(item.image)) throw new CmsError('Select school media for each photograph.');
  for (const item of result.extraDocuments)
    if (!safeImage(item.href) && !/^\/documents\//.test(item.href))
      throw new CmsError('Choose a PDF from the media library.');
  for (const album of result.extraAlbums)
    for (const image of album.images)
      if (!safeImage(image)) throw new CmsError('Invalid album photograph.');
  return result;
}
