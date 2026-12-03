import school from '@/data/school.json';

export const content = school;
import { extraRoutes } from './config';
export * from './config';
export const allPages = [
  ...content.pages.map((p) => ({ route: p.route, title: p.title, text: p.text })),
  ...extraRoutes.map(([route, title]) => ({ route: '/' + route, title, text: title })),
  ...content.albums.map((a) => ({
    route: '/gallery/albums/' + a.slug,
    title: a.title,
    text: a.title,
  })),
];
export const searchItems = [
  ...allPages,
  ...content.documents.map((d) => ({ route: d.href, title: d.title, text: d.category })),
];
export function getPage(route: string) {
  return content.pages.find((p) => p.route === route);
}
export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || 'https://godsonschool.com';
}
