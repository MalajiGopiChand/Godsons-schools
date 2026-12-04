# Godson Public School

A complete Next.js redesign of the public Godson Public School website, prepared for Vercel. It uses the original school identity and locally migrated school media, with a structured content repository, responsive navigation, galleries, parent resources and official document access.

## Run locally

Use Node.js 22.x and the committed npm lockfile.

```powershell
npm ci
npm run dev
```

Open `http://127.0.0.1:3000`. For a production preview:

```powershell
npm run build
npm run start
```

The public website builds without cloud credentials. Visit `/admin` to edit school content. Local changes persist in the ignored `.local/cms` directory. On Vercel, connect a private Blob store for persistent administration, uploads and enquiries; see [admin guide](docs/admin-guide.md). Without cloud storage on Vercel, public forms offer an explicit email-draft handoff.

## What is included

- All seven original homepage slider photographs and the ten original campus-scroll photographs.
- 748 main gallery images across 42 merged original albums; all 863 downloaded original assets retained. An additional 28 responsive AVIF/WebP hero variants are derived from the seven original slider photos.
- 35 searchable document-directory entries, with 36 downloaded PDF assets including the separately linked original application form.
- School history, leadership messages, management, school information, academics, HSC combinations, facilities, infrastructure, admissions, parent policies, contact/location, photos, videos and mandatory public disclosure.
- Responsive desktop mega navigation, a separate mobile menu, school search, academic tabs, sticky campus storytelling, gallery filters, pagination, fullscreen viewing, carousels and reduced-motion support.
- Page metadata, canonical links, School structured data, sitemap, preview no-index rules, optional Google site verification, legacy redirects and Vercel configuration.
- Deferred hero slides, pre-generated responsive hero media, four locally optimized Latin font files, disabled speculative page prefetch and offscreen rendering optimizations.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Browser tests use Playwright with Microsoft Edge and require a running local server. `BASE_URL` can point them to another local port. The final delivery report records the results actually obtained; the presence of tests is not a claim that every check passed.

## Content and maintenance

| File or directory                  | Purpose                                                                                                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/config.ts`                | School contact details, admission announcement, navigation, academic stages and facility summaries                                                           |
| `src/data/school.json`             | Sanitized migrated text, documents, album collections, photo index, homepage assets and map source                                                           |
| `src/data/redirects.json`          | Legacy page, album-query and media redirects consumed by Next.js                                                                                             |
| `public/images/legacy/`            | Preserved original downloaded images, generally served through Next.js image optimization                                                                    |
| `public/images/hero/`              | 28 generated AVIF/WebP variants used by the responsive hero picture elements                                                                                 |
| `public/documents/`                | Unmodified downloaded school PDFs                                                                                                                            |
| `docs/asset-inventory.json`        | Original URLs, source pages, local paths, dimensions, sizes, category, usage-review status, verification status, SHA-256 and derived hero variant references |
| `docs/legacy-crawl.json`           | Crawl evidence: discovered URLs, headings, extracted text, image links and failures                                                                          |
| `scripts/migrate.py`               | Public-source crawl and asset download; Python tooling is needed only for migration                                                                          |
| `scripts/build-content.py`         | Builds the content repository and redirects from the crawl snapshots                                                                                         |
| `scripts/optimize-hero.mjs`        | Generates the responsive hero variants with Sharp and updates inventory references                                                                           |
| `scripts/update-redirect-docs.mjs` | Refreshes the complete redirect ledger after a reviewed regeneration                                                                                         |
| `requirements-migration.txt`       | Pinned BeautifulSoup and Pillow dependencies for optional content migration                                                                                  |

Do not rerun the crawler as part of a production build. The Vercel application uses committed content and local assets. Review a content-generation diff before publishing it.

When intentionally refreshing the source archive, install the optional Python dependencies with `python -m pip install -r requirements-migration.txt`. After updating the seven source slider images or their references, run `node scripts/optimize-hero.mjs` and commit the generated variants with the content changes. No Python installation is required for Vercel.

The first hero photograph loads at high priority; the other six mount only when visited by the carousel. Font preload is disabled to prioritize the photograph. CSS entrances retain readable contrast, and Motion loads only when the scrolling type section approaches. These are implementation choices; measured lab results and any remaining limits belong in the final delivery report rather than a field-performance guarantee.

The school's source has incomplete and historical information. Confirm the full mission statement, current admission cycle, fees, calendar, policy terms and certificate validity with the school. Public-source media availability does not independently establish republishing permission or student/parent consent. See [content verification](docs/content-verification.md).

The administration dashboard includes the existing website content, page editing, rich text and tables, shared navigation/contact settings, homepage slides, academic and facility data, media uploads, albums, documents, private enquiries, draft previews, publishing, version history, content backups and account changes. Student accounts and payments are outside this implementation.

## Project documentation

- [Complete website blueprint](docs/website-blueprint.md)
- [Page and media audit](docs/content-audit.md)
- [Complete sitemap](docs/website-sitemap.md)
- [Legacy redirect mapping](docs/legacy-redirects.md)
- [Content verification and school decisions](docs/content-verification.md)
- [Design system](docs/design-system.md)
- [Vercel deployment guide](docs/deployment.md)
- [Original public-site verification baseline](docs/final-implementation-report.md)
- [Admin guide](docs/admin-guide.md)
- [CMS verification report](docs/admin-verification.md)

Repository requested by the project owner: [MalajiGopiChand/Godsons-schools](https://github.com/MalajiGopiChand/Godsons-schools). The connected Vercel project is `godsonsschools`; its private CMS Blob store has been provisioned. Check the CMS verification report for the latest tested and published revision.
