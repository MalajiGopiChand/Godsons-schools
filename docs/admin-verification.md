# CMS implementation and verification

Verified locally on 4 December 2026 against a production Next.js build and isolated persistent test storage. This report supersedes the original public-site report for administration and enquiry behavior. Its Lighthouse scores remain historical public-site baselines; they were not rerun or claimed for the CMS release.

## Delivered

- Authenticated `/admin` and `/admin/login`, seeded with the owner's exact initial email and a salted password hash. The initial password must be changed before content mutations. No plaintext password is committed.
- Existing school content as defaults: 98 public routes, seven homepage slides, 748 gallery photographs, 42 original album collections, official PDFs, navigation, school/contact information, academics and facilities. Original public assets and redirects remain intact.
- Per-page text, link, image, rich HTML/table and SEO editing, shared header/footer controls, carousel management, photo/PDF upload library, album creation and document links.
- Persistent drafts, authenticated preview, explicit publishing, stale-save conflict handling, last five published versions, page default restore, content export/import and account changes.
- Private admission/contact/visit inbox with idempotent submissions and status updates. Success means the enquiry was stored; no automatic email delivery is claimed.
- Private Vercel Blob storage attached to the connected `godsonsschools` project in `bom1`. Local state and test credentials are ignored and excluded from server output tracing.

## Completed checks

| Check                             | Result                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| Production build                  | Passed with no application build warnings                                                 |
| TypeScript                        | Passed                                                                                    |
| ESLint                            | Passed with no warnings                                                                   |
| Prettier                          | Passed                                                                                    |
| Node test suite                   | 10 passed                                                                                 |
| Playwright browser suite          | 8 passed, 27.5 seconds, Microsoft Edge                                                    |
| Public HTTP/redirect verification | 98 pages, 208 local links, 903 redirects; zero failures                                   |
| Dependency audit                  | Zero vulnerabilities                                                                      |
| Client credential scan            | Initial password, changed test password and bootstrap hash absent from 19 browser bundles |
| Server trace scan                 | Local test state/credentials absent from 15 server traces                                 |

The admin browser test exercised actual UI sign-in, mandatory password change, old-session revocation, unauthorized API rejection, same-origin and CSRF rejection, the default content catalogue, live heading preview, persisted draft isolation from anonymous visitors, public publication, stale revision conflict, media picker keyboard dismissal, image and PDF uploads, draft media privacy, SVG rejection, public referenced media, formatted-content sanitization, new album routing, sitemap updates, metadata and contact changes, enquiry persistence/deduplication/status changes, version restore, default content restoration and logout.

The public tests exercised every original carousel slide, academic tabs, desktop/mobile navigation and keyboard behavior, photo search/pagination/viewer, site search, validated enquiry submission, cross-origin rejection, nine responsive widths from 360 to 1920 pixels, reduced motion, form identifiers, visit fields and representative automated accessibility checks. Admin login/dashboard checks reported no serious or critical axe violations. These are automated checks, not a complete accessibility certification.

Browser tests use private local storage only. Temporary published test changes are restored to the source defaults. The production owner's password and content were not changed by these tests.

## Deployment boundary

The existing Vercel project and private Blob connection have been inspected. Local success does not itself prove a production deployment or cloud-runtime behavior. The GitHub commit/push and any automatic Git deployment are verified separately during handover. Vercel deployment authentication remains enabled; no access-protection setting or school DNS record was changed.

Production and preview currently share the attached Blob store. For independent staging content, connect separate stores before using preview administration. Page/collection changes are content operations rather than arbitrary page-template creation. Programme/facility identifiers correspond to existing routes. New photo albums receive their own dynamic routes. Original PDFs are retained and can be replaced by editing published links.

See [admin guide](admin-guide.md) and [deployment guide](deployment.md) for operating details, limits and backup behavior.

## Verified Git release

The tested implementation was pushed as `d605252`. Vercel stopped its automatic Git deployment because this project requires GitHub-verified commits. This documentation follow-up is created through GitHub’s authenticated `createCommitOnBranch` API, which signs supported commits using GitHub’s signing key. The application source is unchanged, branch history is retained, and the project’s verified-commit requirement remains enabled. The resulting automatic deployment is checked separately for its final status.

## Cloud storage consistency follow-up

A live first-login smoke check exposed a conditional-write conflict that was absent with local file storage. Cloud reads now pair the delivered JSON body with the canonical storage metadata ETag, accepting equivalent weak delivery tags and retrying when the versions differ. Conditional writes remain required. Two additional tests cover weak delivery ETags and concurrent version changes; the unit suite now contains ten tests. The deployed login/storage flow is rechecked after this fix.
