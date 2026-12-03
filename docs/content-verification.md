# Content verification

Audit date: 2 December 2026. The original public school website is the migration source. “Verified” below means observed at that source, not independently certified as current by the school or an authority.

| Information                                       | Source evidence                                                                                           | Treatment in the redesign                                                                                                           |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Godson Public School                              | Original homepage and public disclosure                                                                   | Original name and original logo retained                                                                                            |
| Established academic year 2011–2012               | `history.php`                                                                                             | Published as the school's beginning; no invented milestones                                                                         |
| Founder / visionary Dr. Paul Renganathan          | Homepage, principal message and correspondent page                                                        | Founder and correspondent references retained with the original portrait                                                            |
| Principal Mrs. Archana Praveen, M.A., B.Ed        | Principal page and public disclosure                                                                      | Published name, portrait and qualifications preserved                                                                               |
| Management committee                              | `comittee.php`                                                                                            | All six named members and designations retained                                                                                     |
| Vision: “Shaping the world by the power of Truth” | Original homepage                                                                                         | Preserved exactly                                                                                                                   |
| Mission statement                                 | Homepage publishes only “With absolute trust and faith in God, we endeavour to prepare young students to” | Explicitly identified as incomplete; no invented continuation. The complete published school aim is displayed from the history page |
| CBSE affiliation 1930368                          | Public disclosure                                                                                         | Retained as published; no independent renewal/validity claim                                                                        |
| School code TN55303                               | Public disclosure                                                                                         | Retained as published                                                                                                               |
| Classes through XII                               | School timings and HSC subject table                                                                      | Kindergarten, primary, middle, secondary and senior secondary pathways reflect those published stages                               |
| Five HSC subject combinations                     | `higher-sec.php`                                                                                          | Complete original subject table preserved; current group availability requires office confirmation                                  |
| Over 4,000 library books                          | `facility.php`                                                                                            | Used with a link to published school records; no new enrolment, results or staffing claims invented                                 |
| Hostel                                            | `facility.php`                                                                                            | Original Godson Nannokutty hostel description retained with an explicit request to confirm present availability                     |

## School office details

The primary contact details used throughout the redesign are:

- Address: No. 6, Surapet Main Road, Thirumal Nagar, Chennai – 600099, Tamil Nadu, India.
- Telephone: 044 25656611, linked as `tel:+914425656611`.
- Mobile: 96001 14745, linked as `tel:+919600114745`.
- Main website email: `godsonschoolcbse@gmail.com`.
- Facebook: [Godson CBSE](https://www.facebook.com/godsoncbse).
- Google Maps: the original embedded school location is retained on the contact page; external directions search identifies Godson Public School, Surapet, Chennai.

The mandatory disclosure uses `godsoncbse@gmail.com`, while the main website uses `godsonschoolcbse@gmail.com`. Both are preserved in their source context; the redesign explains the difference and uses the main website email for general enquiries. The legacy footer's incorrect `mailto:mail@example.com` target is corrected. The school should confirm its preferred address before launch.

## Historical or incomplete records

| Item                               | What was found                                                         | School action before the final public launch                                                                                                 |
| ---------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Admission announcement             | Original homepage advertises 2026–2027                                 | Confirm the current cycle; update the structured announcement and form year together when it changes                                         |
| Admission and withdrawal policy    | Includes a 2019–2020 admission reference and historical fees/deadlines | Confirm current eligibility, documentary requirements, withdrawal terms, charges and deadlines; the source policy remains clearly identified |
| Original application PDF           | Filename and original form relate to 2019                              | Retained as an original form, not represented as a newly approved application                                                                |
| Fee structure PDF                  | Published file is 2025–2026                                            | Supply current approved fees if different                                                                                                    |
| Academic calendar PDF              | Published file is 2025–2026                                            | Supply the current calendar; historical files remain accessible                                                                              |
| Financial and other school records | Include 2014–2017 statements and older infrastructure records          | Preserve the historical archive; obtain updated records where required                                                                       |
| Principal message                  | Mentions Grade X achievements during 2014–2019                         | Preserved as the original message, not promoted as a new examination result                                                                  |
| Certificates                       | Original PDF copies downloaded                                         | School must confirm certificate dates, validity and replacements; no altered or regenerated certificates are supplied                        |
| Event albums                       | Original titles include 2019, 2023, 2025 and 2026 collections          | Presented as an archive. Unverified dates are not invented and old events are not labelled upcoming                                          |
| Video captions and availability    | Two original YouTube video references                                  | Playback and caption availability depend on the source publisher                                                                             |
| CEO or additional leadership       | No verified source profile was established                             | No CEO name, qualification, role or biography invented                                                                                       |
| Prospectus                         | Original prospectus is available                                       | Preserved as the school's original PDF; current edition requires office confirmation                                                         |
| Office/visit hours                 | No verified current opening schedule                                   | Visitors are asked to contact the office; requested visit dates/times require confirmation                                                   |

## Media provenance

`asset-inventory.json` records the original URL, referring pages, local path, download result, byte size, available dimensions, category, usage-approval review status, verification status and SHA-256. All 863 discovered downloadable originals were retrieved in the completed crawl; these include 36 PDF assets. The searchable document directory has 35 entries, while the original application is linked separately.

The original hero records also list 28 derived AVIF/WebP variants, generated at 750px and 1600px widths from the seven source photographs. Originals and hashes remain preserved; these variants are not 28 new source images or generated replacement scenes. Only the visited hero slides mount, which changes request timing without dropping any of the seven photographs.

The main photographic gallery includes 748 qualifying image assets; the broader inventory also includes the original logo, small icons, decorative backgrounds and other source media. The 42 original album groups merge pagination into one photo collection per album. All seven original hero images and all ten original campus-scroll photographs are retained.

Media was publicly published by the source website. This establishes provenance, not a separate licence or consent record. The school must confirm republishing rights and appropriate student/parent consent for the final client deployment. No replacement student, staff or founder faces have been generated. Original PDFs have not been rewritten or recreated.

## Functionality requiring external configuration

Admission, contact and visit forms validate details locally. In the default configuration, they prepare an email draft and explicitly state that the enquiry has not been submitted. The user must send the draft from their email app.

Real online email delivery is implemented conditionally and requires Resend sender credentials plus Upstash Redis credentials for distributed rate limiting. A successful UI state requires the email provider to return an accepted email identifier. It does not confirm admission, a visit or inbox delivery. No live school email has been sent as part of the default setup.

There is no Supabase database, public enquiry table, authentication system, student portal or administration dashboard. Those items were optional in the supplied brief and are not represented as completed.
