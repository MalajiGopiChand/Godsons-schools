# Vercel deployment and operations

The repository targets Next.js on Node.js 22.x. The connected Vercel project is `godsonsschools`. A private Blob store named `godsons-school-cms` is attached to it in Mumbai (`bom1`). This provisions persistent CMS storage; it does not establish that the latest code deployment has passed verification. Consult [CMS verification](admin-verification.md) for that status.

## Build settings

- Repository: [MalajiGopiChand/Godsons-schools](https://github.com/MalajiGopiChand/Godsons-schools), branch `main`, root `.`.
- Framework: Next.js. Install: `npm ci`. Build: `npm run build`. Use the normal Next.js output, not static export.
- Node.js: 22.x, as declared by `package.json`.
- `NEXT_PUBLIC_SITE_URL`: the production origin used for canonical URLs and sitemap. Its default is the original school domain. Change it when switching the intended production origin.
- Optional `GOOGLE_SITE_VERIFICATION`: school-supplied Search Console verification value.
- Private `BLOB_READ_WRITE_TOKEN`: injected by the Vercel Blob connection. It must be available at runtime. Never expose it through `NEXT_PUBLIC_` or commit its value.

The private Blob integration was attached for production, preview and development. These environments therefore share one store: preview administration edits the same draft and can publish to the same content used by production. Use separate private stores if the school wants independent staging content. Do not run the destructive admin integration suite against any cloud environment.

`vercel.json` selects the Next.js preset, install/build commands and `bom1` region. The committed lockfile controls dependencies. No Python process, migration crawler or old-school-site connection is needed during production builds. All original assets and 28 optimized hero variants remain committed.

## Admin and enquiries

Open `/admin`. The owner-supplied initial login requires a password change before any content mutation or publication. See [admin guide](admin-guide.md) for all editing and recovery controls. Sessions, password hashes, enquiries and drafts stay in private storage. Only published content and referenced media are publicly served.

With CMS storage available, forms persist valid enquiries in the private admin inbox. No Resend or Upstash credentials are required. There is no automatic outgoing email. Input validation, consent, spam trap, review time, idempotency and persistent rate limits protect submissions. A success message confirms storage, not admission or appointment confirmation.

If Blob is absent on Vercel, administration fails with a configuration message, the public website retains its default content, and forms offer an explicit email-draft handoff. The local file backend is disabled on Vercel. Local development persists in ignored `.local/cms` by default.

## Verification

Stop running Next processes before `npm ci` on Windows to avoid locking the Sharp/SWC binaries.

```powershell
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

Run public Playwright checks in another terminal. They use Microsoft Edge and a running local server. Use `BASE_URL` for an alternate localhost port. Admin tests require fresh isolated local CMS storage and private credentials; follow [admin guide](admin-guide.md). The HTTP verification script records route, local-link and redirect checks in `docs/http-verification.json`. Original public-site Lighthouse measurements are historical baselines, not measurements of the CMS release.

## Browser policies and indexing

Admin pages carry `noindex, nofollow`. Production robots excludes `/api/` and `/admin/`; previews disallow all crawling. These instructions supplement authentication rather than replacing it. Sitemap entries follow published page visibility and include new albums.

The CSP permits same-origin draft preview frames plus Google Maps and the privacy-enhanced YouTube player. Response headers include `nosniff`, same-origin framing and a restrictive referrer policy. Framework inline scripts/styles are permitted. Local private state, environment files and test artifacts are excluded from server tracing.

## Domain and deployment checks

Vercel Git integration builds pushed commits when configured. Confirm the latest deployment's commit, READY status, runtime Blob connection, login screen, public pages, images, PDFs, legacy redirects and sitemap. The existing project enables Vercel deployment authentication; use its normal owner access when checking a protected preview. Do not disable access protection as a testing workaround.

Changing the live school domain/DNS remains a separate owner action. Preserve mail and verification records. Search Console verification and indexing also require the school's account.

For normal school updates, use the admin dashboard. Source defaults remain in `src/lib/config.ts` and `src/data/school.json` for initial setup and restoration. Do not rerun migration scripts during deployment. Review source refreshes and original asset hashes before committing them.
