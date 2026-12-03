import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const base = process.env.BASE_URL || 'http://127.0.0.1:3001';
const response = await fetch(base + '/sitemap.xml');
if (!response.ok) throw new Error('Sitemap unavailable');
const xml = await response.text();
const routes = [...xml.matchAll(/<loc>[^<]*?(https?:\/\/[^<]+)<\/loc>/g)].map(
  (m) => new URL(m[1]).pathname,
);
const queue = [...new Set([...routes, '/search'])];
const results = [],
  failures = [],
  links = new Set();
for (const route of queue) {
  try {
    const res = await fetch(base + route);
    const html = await res.text();
    results.push({ route, status: res.status });
    if (res.status !== 200) failures.push({ route, status: res.status });
    for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const href = m[1].replaceAll('&amp;', '&');
      if (href.startsWith('/') && !href.startsWith('//')) links.add(href);
    }
    if ((html.match(/<h1\b/g) || []).length !== 1)
      failures.push({ route, error: 'Expected exactly one h1' });
  } catch (error) {
    failures.push({ route, error: String(error) });
  }
}
for (const href of links) {
  const pathname = new URL(href, base).pathname;
  if (pathname.startsWith('/images/') || pathname.startsWith('/documents/')) {
    if (!existsSync('public' + decodeURIComponent(pathname)))
      failures.push({ href, error: 'Missing local file' });
  } else if (!results.some((r) => r.route === pathname)) {
    const response = await fetch(new URL(href, base));
    if (response.status !== 200) failures.push({ href, status: response.status });
  }
}
const redirects = JSON.parse(readFileSync('src/data/redirects.json', 'utf8'));
for (const item of redirects.filter((r) => !r.source.includes(':'))) {
  const query = item.has
    ? '?' + new URLSearchParams(item.has.map((h) => [h.key, h.value.replace(/\\(.)/g, '$1')]))
    : '';
  const r = await fetch(base + item.source + query, { redirect: 'manual' });
  if (r.status !== 308 || !decodeURI(r.headers.get('location') || '').includes(item.destination))
    failures.push({
      redirect: item.source + query,
      status: r.status,
      location: r.headers.get('location'),
    });
}
const unknown = await fetch(base + '/does-not-exist');
if (unknown.status !== 404) failures.push({ route: '/does-not-exist', status: unknown.status });
const output = {
  pagesChecked: results.length,
  internalLinksChecked: links.size,
  redirectsChecked: redirects.length,
  failures,
  results,
};
writeFileSync('docs/http-verification.json', JSON.stringify(output, null, 2));
console.log(
  JSON.stringify(
    {
      ...output,
      failures: failures.slice(0, 5),
      failureCount: failures.length,
      results: undefined,
    },
    null,
    2,
  ),
);
if (failures.length) process.exitCode = 1;
