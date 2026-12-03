# Vercel deployment and operations

The project is prepared as a standard Next.js application. Importing and publishing it on Vercel is the repository owner's next step; this document does not claim a deployment has been created.

## Repository import

1. Import [MalajiGopiChand/Godsons-schools](https://github.com/MalajiGopiChand/Godsons-schools) in the intended Vercel account/team after the final commit is pushed.
2. Select the actual production branch chosen for the repository. Use the repository root (`.`); this is not a nested monorepo project.
3. Select the Next.js framework preset and Node.js 22.x.
4. Use `npm ci` as the install command and `npm run build` as the build command. Keep the normal Next.js output setting; do not select a static-export output directory.
5. Set `NEXT_PUBLIC_SITE_URL` to the intended deployment origin, for example the final Vercel URL or `https://godsonschool.com`. This controls canonical links, metadata and sitemap URLs.
6. Deploy and check the actual build logs, representative pages, images, PDFs, legacy URLs, sitemap and contact flow on that deployment.

`vercel.json` declares Next.js, the install/build commands and the Mumbai (`bom1`) function region. The committed lockfile makes `npm ci` reproducible. The production build requires neither Python nor a live connection to the old school website.

The committed `public/images/hero/` directory contains 28 pre-generated responsive AVIF/WebP files. Keep these files in the deployment; the hero uses them directly and mounts later slides only when needed. Other school images use the configured Next.js image optimizer. Fontsource supplies four selected Latin font files through `next/font/local`; they are emitted by the Next.js build without external font downloads. Speculative link prefetch and font preload are deliberately disabled to prioritize visible content.

## Search indexing and browser policy

Vercel automatically supplies `VERCEL_ENV`. When it is `preview`, the application emits `noindex, nofollow` metadata and a `robots.txt` rule disallowing all crawling. Production emits indexable metadata and permits public content while excluding `/api/`. These crawler instructions are not authentication or access control. Confirm that the final intended deployment is using the correct Vercel environment before requesting indexing.

`GOOGLE_SITE_VERIFICATION` is an optional Search Console verification value supplied by the school. If configured, Next.js emits it as public verification metadata. It does not require a code change; rebuild/redeploy after setting it. Verification and indexing themselves must be completed through the school's Search Console account.

Next.js response headers include a Content Security Policy restricting default resources to the site, with specific frame access for Google Maps and the privacy-enhanced YouTube player. Inline scripts/styles are explicitly allowed for the framework's generated content; development additionally permits the evaluation needed by development tooling. This is the implemented policy, not a claim of nonce-based CSP or complete security certification. Verify actual response headers and third-party frames on the final deployment after any policy change.

## Enquiry modes

With no email-service credentials, the website remains usable and builds successfully. Forms validate the details, prepare a `mailto:` draft and tell the visitor that it has not been submitted. The visitor reviews and sends it in their own email app. Phone and direct email links remain available.

For actual online submission, configure all four server-only variables in the intended Vercel environment:

| Variable                   | Purpose                                                        |
| -------------------------- | -------------------------------------------------------------- |
| `RESEND_API_KEY`           | Server authorization to the Resend email service               |
| `ENQUIRY_FROM_EMAIL`       | Authorized sender on a domain verified with the email provider |
| `UPSTASH_REDIS_REST_URL`   | HTTPS REST endpoint for the rate-limit store                   |
| `UPSTASH_REDIS_REST_TOKEN` | Server authorization for that store                            |

Keep these four service credentials in Vercel environment settings or an ignored local `.env.local`; never place them in source control or in a `NEXT_PUBLIC_` variable. The site URL and optional Google verification metadata are intended to be public; email and Redis credentials are not. Use school-controlled service accounts and an authorized sender.

Rebuild/redeploy after changing enquiry credentials: the form mode is selected when its server-rendered page is produced. In a controlled test, verify the email service's accepted request and the school-controlled destination. No credentials or live school email delivery were supplied or exercised by the default local setup.

Online submission behavior includes server-side Zod validation, consent, origin checking, body-size limits, a hidden spam field, a minimum form review time, a durable five-requests-per-ten-minutes limit per pseudonymous address key, provider idempotency, bounded upstream requests and error responses that do not expose provider secrets. A success response means the provider accepted the message; it does not confirm admission, appointment availability or delivery into an inbox.

## Local production checks

```powershell
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

In another terminal, run `npm run test:e2e` against the default local port 3000. The existing Playwright configuration uses Microsoft Edge. To test a production process on port 3001 instead:

```powershell
node node_modules/next/dist/bin/next start -p 3001 -H 127.0.0.1
```

In a separate PowerShell terminal:

```powershell
$env:BASE_URL='http://127.0.0.1:3001'
node scripts/verify-http.mjs
npm run test:e2e
```

The HTTP verification script records route, local-link and redirect findings in `docs/http-verification.json`. Review the final implementation report for the exact tested revision and outstanding limits.

## Before changing the live school domain

Confirm the intended school domain and account ownership, publish and verify the Vercel deployment, and then configure the domain through the owner's normal hosting workflow. Preserve existing mail and verification DNS records. This repository does not change DNS, transfer the domain or replace the existing live site automatically.

Confirm the current admission cycle, fee/calendar editions, policy terms, certificate validity, preferred email and media consent with the school. The source-faithful archive intentionally retains historical documents and identifies them.

## Updating the website

- Edit school settings/navigation/summary content in `src/lib/config.ts`. Review related form-year values when the admission cycle changes.
- Edit migrated text and indices in `src/data/school.json`, or regenerate through the migration tooling from reviewed source snapshots. Generation overwrites the generated JSON and redirect list.
- Place approved replacement photos in `public/images/` and official PDFs in `public/documents/`; update the source inventory and the references together.
- If hero sources change, run `node scripts/optimize-hero.mjs` and commit the resulting AVIF/WebP variants and inventory updates. Regenerate the human-readable redirect ledger with `node scripts/update-redirect-docs.mjs` after reviewing generated mappings. The generic gallery fallback must remain after specific original-media rules.
- Run the appropriate checks, review the change and push the new commit. Vercel's Git integration can then build the connected branch.

Only a deliberate migration refresh needs Python: `requirements-migration.txt` pins BeautifulSoup and Pillow for that work. These dependencies and the legacy crawl are not part of `npm ci` or the Vercel production build. Preserve reviewed snapshots and inspect regenerated text, contact details, documents, asset hashes and redirects before release.

There is no administration dashboard, Supabase project, student login, payment integration or enquiry database to configure for this release. Those optional features require a separate implementation with authenticated access and explicit data handling rules.
