import type { schoolInfo, navigation, pathways, programmes, facilities } from '@/lib/config';

export type Slide = { image: string; label: string; line: string; accent: string; text: string };
export type Collections = {
  schoolInfo: typeof schoolInfo;
  navigation: typeof navigation;
  pathways: typeof pathways;
  programmes: typeof programmes;
  facilities: typeof facilities;
  slides: Slide[];
};
export type PageMeta = { title: string; description: string; visible: boolean };
export type PublicCms = {
  fields: Record<string, string>;
  metadata: Record<string, PageMeta>;
  collections: Collections;
  extraAlbums: { slug: string; title: string; images: string[] }[];
  extraDocuments: { title: string; href: string; category: string }[];
  hiddenMedia: string[];
};
export type CmsMedia = {
  id: string;
  name: string;
  href: string;
  path: string;
  type: string;
  size: number;
  createdAt: string;
};
export type Enquiry = {
  id: string;
  kind: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  className?: string;
  year?: string;
  subject?: string;
  visitDate?: string;
  visitTime?: string;
  contactMethod: string;
  createdAt: string;
  status: 'new' | 'contacted' | 'closed';
};
export type CmsDocument = {
  schema: 1;
  revision: number;
  contentRevision: number;
  auth: {
    email: string;
    passwordHash: string;
    secret: string;
    sessionVersion: number;
    mustChangePassword: boolean;
  };
  published: PublicCms;
  draft: PublicCms;
  media: CmsMedia[];
  enquiries: Enquiry[];
  attempts: Record<string, { count: number; until: number }>;
  history: { id: string; date: string; content: PublicCms }[];
  audit: { date: string; action: string }[];
};
export type CmsField = {
  key: string;
  kind: 'text' | 'html' | 'image' | 'link' | 'attribute';
  label: string;
  value: string;
  original: string;
};

export function contentKey(scope: string, route: string, kind: string, value: string) {
  let a = 2166136261,
    b = 5381;
  const input = value.trim().replace(/\s+/g, ' ');
  for (let i = 0; i < input.length; i++) {
    a = Math.imul(a ^ input.charCodeAt(i), 16777619);
    b = Math.imul(b, 33) ^ input.charCodeAt(i);
  }
  return `${scope}|${route}|${kind}|${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`;
}
