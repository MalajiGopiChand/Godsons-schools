import { readFileSync, writeFileSync } from 'node:fs';
const rules = JSON.parse(readFileSync('src/data/redirects.json', 'utf8'));
const intro = `# Legacy URL redirects

\`src/data/redirects.json\` is the executable source of truth, consumed by \`next.config.ts\`. Rules use permanent HTTP 308 redirects. The same paths work on a Vercel preview. Redirecting the original domain requires that domain to serve the new application.

This ledger records ${rules.length} rules. Regenerate it with \`node scripts/update-redirect-docs.mjs\` after reviewing a content migration.

## Rule order and behavior

1. Institutional PHP pages map to their corresponding readable routes.
2. Gallery requests with an album \`list\` query map to the complete combined album; pagination no longer divides it.
3. Specific original media and PDF paths map to the locally preserved files. Encoded path characters are retained.
4. The general \`/photo-gallery/:path*\` fallback comes last, so it cannot intercept individual image redirects.

Official PDFs are unchanged. The old incorrect \`mailto:mail@example.com\` is corrected in the rendered links. Telephone, email, Facebook and Maps remain direct destinations. See \`docs/http-verification.json\` for the actual production checks.

## Complete rule inventory

| Legacy request path / query | New destination | Permanent |
| --- | --- | --- |
`;
const rows = rules.map((r) => {
  const query = r.has
    ? '?' + r.has.map((c) => c.key + '=' + c.value.replace(/\\(.)/g, '$1')).join('&')
    : '';
  return '| `' + r.source + query + '` | `' + r.destination + '` | Yes |';
});
writeFileSync('docs/legacy-redirects.md', intro + rows.join('\n') + '\n');
