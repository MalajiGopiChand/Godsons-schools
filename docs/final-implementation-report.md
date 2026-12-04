# Original public-site implementation report

> Historical baseline before the administration dashboard. Current CMS behavior and checks are recorded in [admin verification](admin-verification.md); the performance scores below have not been carried forward as CMS measurements.

Completed local verification: 4 December 2026. The public website is ready for repository handover and a standard Vercel import. The existing live school website and DNS have not been changed.

## Delivered website

- 98 public HTML routes covering the homepage, school history, founder/correspondent, principal, six-member management committee, vision/aim, school records, academic stages, HSC subject combinations, admissions, facilities, infrastructure, campus life, parent policies, contact/location, galleries, disclosure, search, privacy and accessibility.
- The complete route list is in [website-sitemap.md](website-sitemap.md). The [website blueprint](website-blueprint.md) describes the page compositions, navigation and visitor journeys.
- Sticky desktop mega navigation, a separate mobile dialog menu, keyboard navigation and focus restoration, search, academic tabs, FAQs, gallery search/filtering, progressive photo loading, fullscreen viewing, video dialogs and admission/contact/visit enquiry forms.
- Seven original hero photographs, crossfades, pause/play, direct selection, numbering, keyboard arrows and swipe. All ten original campus-scroll photos and the original homepage photographic/notice collection remain accessible on the homepage.
- Sticky desktop campus storytelling, lightweight mobile alternatives, photographic rails, native CSS section movement and hover states, and scroll-linked typography with Motion loaded near its viewport. Reduced-motion settings and offscreen timer cleanup are respected.

## Migration coverage

| Evidence                                    | Result                                                          |
| ------------------------------------------- | --------------------------------------------------------------- |
| Public source URLs discovered and retrieved | 100, including album pagination                                 |
| Original downloadable asset records         | 863 downloaded; no unavailable asset records                    |
| Main photographic gallery                   | 748 images                                                      |
| Combined original albums                    | 42; pagination merged without dropping photos                   |
| Original PDF assets                         | 36, preserved without rewriting                                 |
| Searchable document directory               | 35 entries; the original 2019 application is linked separately  |
| Derived hero files                          | 28 responsive AVIF/WebP variants; original photos also retained |
| Permanent legacy mappings                   | 903, including pages, album queries, original photos and PDFs   |

The [content audit](content-audit.md), [asset inventory](asset-inventory.json) and [crawl evidence](legacy-crawl.json) retain provenance. The inventory includes local paths, dimensions, download status, source SHA-256 values, categories and usage-review information. There were no failed page fetches in the completed crawl. Small original branding/interface assets remain locally available and have legacy URL mappings.

School policies, full leadership messages, tables, contact details and official records are preserved. The incorrect old `mailto:mail@example.com` destination is repaired. Both school email addresses remain documented in their original contexts.

## Verification

| Check                              | Result                                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Strict TypeScript                  | Passed                                                                                                           |
| ESLint                             | Passed                                                                                                           |
| Migration/content tests            | 7 passed                                                                                                         |
| Optimized Next.js production build | Passed; public institutional routes prerendered where applicable                                                 |
| Playwright browser tests           | 7 passed against the production server                                                                           |
| Public page HTTP checks            | 98 successful                                                                                                    |
| Internal links checked             | 208; no failures                                                                                                 |
| Legacy redirect rules              | 903 checked; no failures                                                                                         |
| Unknown URL handling               | Confirmed HTTP 404                                                                                               |
| Responsive widths                  | 360, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px checked without horizontal page overflow                    |
| Automated accessibility            | No serious or critical Axe findings across six representative pages                                              |
| Enquiry behavior                   | Validation, email-draft handoff, invalid input, cross-origin rejection and unconfigured delivery response tested |

See [HTTP verification](http-verification.json) and the committed Playwright test suite. Presentation screenshots are available in [screenshots](screenshots/). Automated checks do not constitute a full accessibility certification; scanned source PDFs and third-party video captions retain their original limitations.

## Measured performance

The final clean `npm ci`, production build and formatting check passed. The dependency audit reports **zero vulnerabilities**. A case-sensitive comparison also verified **791 public asset references**, with no missing or incorrectly cased paths; this guards against Windows-to-Linux/Vercel path differences. See [dependency audit](dependency-audit.json) and [path verification](path-verification.json).

Lighthouse 12.8.2 measured the local **production build**, using simulated mobile throttling and a separate desktop run.

| Measurement              | Mobile | Desktop |
| ------------------------ | ------ | ------- |
| Performance              | 93     | 99      |
| Accessibility            | 100    | 100     |
| Best practices           | 100    | 100     |
| SEO                      | 100    | 100     |
| First contentful paint   | 1.7s   | 0.5s    |
| Largest contentful paint | 3.1s   | 0.8s    |
| Total blocking time      | 50ms   | 0ms     |
| Cumulative layout shift  | 0      | 0.001   |

The initial mobile baseline was 60. Improvements include requesting only the visible hero photo, static responsive hero formats, prioritizing that photo, reducing font requests, deferring Motion, disabling speculative navigation prefetch and limiting offscreen layout/animation work. All original content remains available.

Reports: [mobile](lighthouse-mobile.json), [desktop](lighthouse-desktop.json), [initial baseline](lighthouse-mobile-baseline.json). These are lab results, not field Core Web Vitals. Mobile LCP remains above the aspirational 2.5s target under this simulated profile; production hosting/network conditions must be measured after deployment. Field INP was not measured.

## Integrations and configuration

- Phone, mobile, email, Facebook, original Google Maps location/directions and both original YouTube references have working destinations. External playback/captions depend on their publishers.
- Forms currently prepare an email draft and clearly state that it has **not** been submitted. The visitor reviews and sends it from their email app.
- Real online sending is implemented conditionally through Resend with Upstash distributed rate limiting. It requires the four server-only settings in [.env.example](../.env.example) and a rebuild. Live school email delivery has not been exercised without those credentials.
- No enquiry database, Supabase project, student login, payment gateway or optional administration dashboard is represented as completed.
- School/Breadcrumb structured data, page metadata, canonical URLs, sitemap, robots rules, optional Search Console verification, preview noindex behavior and integration-compatible security headers/CSP are included.

## School verification still required

The source publishes only the beginning of its mission statement. No continuation was invented; the complete published school aim is used. The school should confirm the current admission cycle, current fees/calendar, historical policy terms, certificate validity, preferred email, hostel availability and permission to republish student photographs. Historical documents remain identified and available. See [content-verification.md](content-verification.md).

## Repository and Vercel handover

Delivery target: [MalajiGopiChand/Godsons-schools](https://github.com/MalajiGopiChand/Godsons-schools), branch `main`. The final chat records the verified push outcome and commit.

Use Node.js **22.x**, repository root `.`, `npm ci`, and `npm run build`. Keep the standard Next.js output setting. No Python runtime or old-site access is needed for Vercel builds. Set `NEXT_PUBLIC_SITE_URL` to the intended origin; configure email credentials only when enabling online delivery. Full setup, environment, domain and rollback guidance is in [deployment.md](deployment.md).

Vercel deployment is the owner's next step, as requested. No deployment or production-domain switch is claimed by this report.
