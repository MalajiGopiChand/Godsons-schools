# Complete website blueprint

This is the implemented structure for the Godson Public School redesign. Its content comes from the original public school site; visual composition uses Godson's identity with an editorial institutional approach. The route-by-route list is in [website-sitemap.md](website-sitemap.md), source mapping in [content-audit.md](content-audit.md), and school review items in [content-verification.md](content-verification.md).

## Visitor journeys

| Visitor task               | Entry and destination                                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Learn about the school     | Homepage introduction → About → complete history, founder/correspondent, principal, management, vision/aim and records            |
| Understand academic stages | Homepage tabs or Academics → Kindergarten, primary, middle, secondary, senior secondary and original HSC table                    |
| Begin an admission enquiry | Announcement or enquiry CTA → Admissions overview, process, prospectus, FAQ and enquiry form                                      |
| Prepare for the school day | Parents → searchable instructions, appeal, rules, uniform, timing, attendance, discipline, examinations and library guidance      |
| Explore school facilities  | Sticky campus experience or Facilities → library, science subjects, computers, classrooms, sports/yoga, hostel and infrastructure |
| View authentic school life | Campus life → original club/competition tables, sports, event archive, photo albums, complete gallery and original videos         |
| Find official information  | Utility/footer/Parents → Mandatory public disclosure, local documents, school-detail archive and historical records               |
| Contact or visit           | Contact → telephone, mobile, email, Facebook, address, original map, directions and visit request                                 |
| Find a specific topic      | Site search → real school pages and document destinations                                                                         |

## Homepage sequence

| Section                     | Content and interaction                                                                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Utility and main navigation | Published CBSE affiliation, contact access, disclosure, original logo, categorized desktop menus, mobile drawer, search and enquiry                                          |
| Cinematic hero              | All seven original slider images, editorial stories, relevant CTAs, numbering, direct selection, progress styling, previous/next, pause/play, keyboard and swipe             |
| Admissions strip            | Source-verified 2026–2027 announcement and admission enquiry destination                                                                                                     |
| Journey directory           | Six working paths: academics, admissions, campus life, facilities, parent resources and campus visit                                                                         |
| School welcome              | Original campus image, supporting classroom image, 2011 beginning and school history                                                                                         |
| Vision and aim              | Exact vision statement and the verified complete school aim; no fabricated mission continuation                                                                              |
| Academic journey            | Five class-stage tabs with photos, concise descriptions and dedicated destinations                                                                                           |
| Campus storytelling         | Library, science, computers, classrooms and sports/yoga; sticky desktop photo transitions and mobile stacked sections                                                        |
| Original campus rail        | All ten original scrolling facility photos, with native horizontal scrolling and pauseable automatic movement                                                                |
| Editorial type transition   | Scroll-linked learning words, hidden from assistive reading and reduced when motion is disabled                                                                              |
| School values               | Verified academic development, character and co-curricular opportunities                                                                                                     |
| Life at Godson              | Curated authentic photographs with gallery destinations and an original video entry                                                                                          |
| Leadership                  | Original correspondent and principal portraits, published names, short source-grounded quotations and complete message links                                                 |
| School facts                | Published 2011 beginning, library book count, CBSE affiliation and school stages; no invented achievement counters                                                           |
| Parent resources            | Direct access to timing, uniform, parent instructions, examinations and disclosure                                                                                           |
| Admissions feature          | Enquiry and original prospectus access                                                                                                                                       |
| Contact and location        | Published address, telephone, email and external Google Maps directions                                                                                                      |
| Original homepage archive   | Original photographic/notice collection retained alongside the full school gallery; small source icons remain in the asset archive and branding is used in the header/footer |
| Institutional footer        | School identity, all major directories, disclosure, complete contact details, Facebook, privacy, accessibility, search and back to top                                       |

## Internal page layouts

- About uses campus storytelling, history and source-supported milestones. Leadership pages combine original portraits with full published messages. Management preserves the complete six-member committee table.
- Academics uses a photographic introduction, stage tabs, programme destinations and related parent resources. Senior secondary preserves the original five-group subject table.
- Admissions uses a clear three-step process, a form, original admission/withdrawal guidance, downloadable source materials and FAQs. Historical policy references remain identified.
- Facilities and infrastructure preserve original descriptions and associated photographs; detailed facility destinations explain only published features. Hostel availability is left for school confirmation.
- Parent pages prioritize reading, policy tables and practical related links. Official wording is preserved, with source-age notes where needed.
- Gallery provides 748 main images, 42 merged albums, search/filtering, progressive loading and a fullscreen viewer. The events destination is an archive, not an invented future schedule.
- Public disclosure preserves the school's general, documents, results, teaching staff and infrastructure tables. Local PDFs and the original inspection video remain accessible.
- Contact supplies the original Google Maps embed, direct communication links, a contact form and a separate campus-visit request form.
- Privacy and accessibility explain the website's actual behavior, source-document limitations and help channels. Custom not-found and error states provide recovery paths.

## Technical boundaries

The application uses Next.js App Router, React, strict TypeScript, modern CSS, Motion, Lucide icons, Zod and Sharp. Most institutional content is server-rendered or generated from the structured repository; interactive controls are client components. Images are local. Most use Next.js responsive optimization; the seven hero originals also have 28 pre-generated AVIF/WebP variants served by responsive picture elements. Only visited slides mount, and the initial slide has explicit loading priority.

Four selected Latin font files are bundled through `next/font/local` with font preload disabled. Links disable speculative prefetch to avoid competing initial route payloads. CSS scroll entrances preserve full contrast, offscreen sections use native content visibility, and Motion is imported only as the moving-type section approaches. These design choices do not by themselves establish field Core Web Vitals or universal performance results.

`src/data/school.json` contains sanitized original text, tables and media references. `src/lib/config.ts` supplies editable school summaries, contact details and navigation. `src/data/redirects.json` supplies permanent legacy mappings to Next.js, with the generic gallery fallback following specific asset redirects. The crawl and asset manifests retain provenance, including original asset hashes, category, school-approval status and derived hero references. `scripts/update-redirect-docs.mjs` refreshes the readable ledger.

Vercel previews emit no-index metadata and disallow crawling; production permits indexing of public pages. Optional `GOOGLE_SITE_VERIFICATION` supplies the school's Search Console metadata. Response headers include an explicitly configured CSP with permitted Google Maps/YouTube frames and the inline script/style allowances used by the application. These measures are documented without claiming security certification or treating robots rules as access control.

Forms have a working default email-draft flow. The visitor must send the email. Real online sending is conditional on Resend and distributed Upstash rate-limit configuration; the UI does not claim success without provider acceptance. Admission and visits always remain subject to school confirmation. No live email delivery test is claimed.

No Supabase, authentication, administration dashboard, student records portal, online fee collection or payment gateway is part of this release. These optional brief items are not represented by mock dashboards or fabricated success states.

## Review and handover

The original homepage, all discovered policy pages, gallery pagination and linked downloadable assets were crawled. All 863 downloaded assets are local; the 748-image public gallery is a photographic subset, while the full archive includes original logo/icons and background assets. There are 35 searchable document records and 36 downloaded PDFs including the separate original application.

The delivery report should distinguish successful local build/checks, browser verification, remaining school content confirmations, external-service configuration, repository push status and Vercel deployment status. Publishing on Vercel is the owner's requested next step after repository handover.
