# Website sitemap

This lists the implemented public HTML destinations. The route registry is `src/lib/content.ts`, with migrated pages and albums from `src/data/school.json` and authored overview/resource routes from `src/lib/config.ts`. Unknown routes use the custom not-found page.

There are 98 public HTML routes in this inventory, including 42 album destinations. `/robots.txt`, `/sitemap.xml` and `POST /api/enquiries` are additional technical endpoints.

| Route family                        | Purpose                                                           |
| ----------------------------------- | ----------------------------------------------------------------- |
| `/`                                 | Complete institutional homepage                                   |
| `/about`                            | School story, leadership, vision/aim and official school records  |
| `/academics`                        | Academic stages, senior secondary groups and timings              |
| `/admissions`                       | Enquiry, process/withdrawal, prospectus and FAQ                   |
| `/campus-life`                      | School life, club/competition tables and sports                   |
| `/facilities`                       | Published learning spaces, sports, hostel and infrastructure      |
| `/parents`                          | Searchable policies and school-day information                    |
| `/gallery`                          | Complete photos, albums, original videos and 2023–2024 collection |
| `/events`                           | Original event-album archive                                      |
| `/mandatory-public-disclosure`      | Original statutory tables and PDFs                                |
| `/contact`                          | School office, map, direct contact and visit request              |
| `/search`                           | Page/document search                                              |
| `/privacy-policy`, `/accessibility` | Actual data handling and access information                       |

## Full route list

### Home

- `/`

### About

- `/about`
- `/about/correspondent`
- `/about/founder`
- `/about/history`
- `/about/management`
- `/about/principal`
- `/about/school-details`
- `/about/vision-mission`

### Academics

- `/academics`
- `/academics/kindergarten`
- `/academics/middle-school`
- `/academics/primary`
- `/academics/school-timings`
- `/academics/secondary`
- `/academics/senior-secondary`

### Admissions

- `/admissions`
- `/admissions/enquiry`
- `/admissions/faq`
- `/admissions/procedure`
- `/admissions/prospectus`

### Campus life

- `/campus-life`
- `/campus-life/clubs`
- `/campus-life/sports`

### Facilities

- `/facilities`
- `/facilities/biology-lab`
- `/facilities/chemistry-lab`
- `/facilities/classrooms`
- `/facilities/computer-lab`
- `/facilities/hostel`
- `/facilities/library`
- `/facilities/physics-lab`
- `/facilities/playground`
- `/facilities/science-labs`
- `/facilities/yoga`
- `/infrastructure`

### Parents

- `/parents`
- `/parents/an-appeal`
- `/parents/attendance`
- `/parents/discipline`
- `/parents/examinations`
- `/parents/instructions`
- `/parents/library-rules`
- `/parents/school-rules`
- `/parents/uniform`

### Gallery

- `/gallery`
- `/gallery/albums`
- `/gallery/albums/1stday-assembly`
- `/gallery/albums/2026`
- `/gallery/albums/2026-achievers`
- `/gallery/albums/2026-annual-day`
- `/gallery/albums/2026-assembly`
- `/gallery/albums/2026-back-to-school`
- `/gallery/albums/2026-christmas`
- `/gallery/albums/2026-class-activity`
- `/gallery/albums/2026-classrooms`
- `/gallery/albums/2026-exam-result`
- `/gallery/albums/2026-halloween`
- `/gallery/albums/2026-indoor-activity`
- `/gallery/albums/2026-lab`
- `/gallery/albums/2026-library`
- `/gallery/albums/2026-ptm`
- `/gallery/albums/2026-selfie-booth`
- `/gallery/albums/2026-snow-kingdom`
- `/gallery/albums/activities-2019`
- `/gallery/albums/annual-day`
- `/gallery/albums/annual-day-2019`
- `/gallery/albums/annual-day2025`
- `/gallery/albums/assembly-2019`
- `/gallery/albums/christmas`
- `/gallery/albums/education`
- `/gallery/albums/festival-activity`
- `/gallery/albums/first-day-of-school`
- `/gallery/albums/founder-days-photos`
- `/gallery/albums/inspection`
- `/gallery/albums/kg-april-activity`
- `/gallery/albums/maths-activity`
- `/gallery/albums/medical-camp`
- `/gallery/albums/middle-school`
- `/gallery/albums/pongal-celebration`
- `/gallery/albums/pongal-celebration-2023`
- `/gallery/albums/pub`
- `/gallery/albums/republic-day`
- `/gallery/albums/sports-day`
- `/gallery/albums/sports-day-2019`
- `/gallery/albums/summer-rally`
- `/gallery/albums/throw-ball`
- `/gallery/albums/vijayadhasami`
- `/gallery/albums/yellow-day`
- `/gallery/glimpses-2023-2024`
- `/gallery/photos`
- `/gallery/videos`

### Events

- `/events`

### Other

- `/accessibility`
- `/contact`
- `/mandatory-public-disclosure`
- `/privacy-policy`
- `/search`

## Technical destinations

- `/sitemap.xml`: generated from the page registry, excluding the search page.
- `/robots.txt`: production allows public content and excludes `/api/`; Vercel previews disallow all crawling and also emit no-index page metadata.
- `POST /api/enquiries`: validates and conditionally sends an enquiry; returns an explicit unavailable state when delivery credentials are absent.
- `/documents/*`: local original PDFs.
- `/images/legacy/*`: local original image assets, with responsive delivery through Next.js image optimization.
- `/images/hero/*`: 28 pre-generated AVIF/WebP hero variants derived from seven original photographs.
- Unknown paths: custom 404; unexpected render errors: recovery page.

Prospective programme names from the supplied prompt are published only when the source supports them. No empty admin/student pages or unverified upcoming-event pages have been added.
