# Design system

The design is an original Godson Public School composition informed by institutional university website conventions, including the Deakin reference. Godson's content, original logo and photographs supply its identity; no Deakin logo, source code, campus photograph or institutional claim is reused.

## Brand tokens

| Token                  | Value     | Use                                                                          |
| ---------------------- | --------- | ---------------------------------------------------------------------------- |
| Godson Blue            | `#087DBB` | Brand accents, selected states and rules                                     |
| Accessible action blue | `#05669C` | Primary actions and text links                                               |
| Academic Navy          | `#082D49` | Headings, navigation, large photographic overlays and institutional surfaces |
| Sunshine Gold          | `#F0CC26` | Admission strip, highlighted words and primary photographic CTAs             |
| Ice Blue               | `#EDF7FC` | Academic panels, page introductions and supporting sections                  |
| Soft Gold              | `#FFF8DF` | Vision section and source-information notices                                |
| Crimson                | `#A6293D` | Validation and restrained accents                                            |
| Main text              | `#202B36` | Reading text                                                                 |
| Secondary text         | `#526475` | Supporting information                                                       |
| Border                 | `#DCE7EF` | Dividers, form fields and table structure                                    |

Colors are centralized as CSS custom properties in `src/app/globals.css`. Navy text is used on gold buttons. The exact original logo image and its original colors/proportions are preserved; the website does not replace it with an AI-generated mark.

## Typography and layout

- Manrope supplies editorial headings; Inter supplies body text, forms and utilities. Four selected Latin font files from Fontsource are bundled and optimized through `next/font/local`, avoiding external font requests and unnecessary weights. Font preloading is disabled so the initial hero photograph receives network priority; fonts use swap display.
- Fluid heading sizes use `clamp()`. The base reading font is 16px with generous line height. Supporting labels and metadata use smaller sizes.
- Large sections follow an editorial sequence: full-width photography, open link grids, asymmetric image/text compositions, a vision statement, academic tabs, sticky facility storytelling and a dark photographic gallery.
- The main container has a 1600px maximum with fluid horizontal gutters. Mobile uses a dedicated composition and 20–24px gutters. Internal policy pages use readable article columns, side navigation and scrollable data tables.
- Corners are predominantly square; thin rules, generous whitespace and restrained shadows carry the visual hierarchy.

## Reusable components

| Component               | Behavior                                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Header                  | Sticky institutional header, desktop categorized mega navigation, search, enquiry CTA and separate dialog-based mobile navigation           |
| Hero                    | Seven original photographs, automatic story rotation, previous/next, direct slide selection, pause/play, keyboard arrows and touch gestures |
| AcademicJourney         | Five academic stages, accessible tabs and keyboard navigation, photographic panel and a dedicated destination per stage                     |
| CampusExperience        | Sticky desktop photograph changes as facility text enters view; mobile uses stacked photos and readable text                                |
| ImageRail               | Horizontal native scrolling, directional controls and pauseable auto-scroll; timers stop when offscreen or the document is hidden           |
| Gallery                 | Search, album filter, progressive image loading, fullscreen dialog, previous/next and keyboard navigation                                   |
| VideoCard               | Original school video opens in a dialog; the YouTube player is created on demand                                                            |
| ResourceSearch          | Lightweight structured search across school pages, parent policies and document titles                                                      |
| EnquiryForm             | Admission/contact/visit variants, labelled fields, consent, inline errors and truthful draft/delivery states                                |
| Article/records layouts | Breadcrumbs, related navigation, preserved policy text, responsive tables, local PDFs and original associated images                        |

## Motion and accessibility

CSS provides crossfades, image movement, progressive scroll-driven section entrances, underline states and gallery interactions. Entrances keep reading content at full contrast. Motion for React is loaded only when the scrolling typography section approaches the viewport. Native browser scrolling remains in control; there is no scroll hijacking or long splash/loading sequence.

The reduced-motion preference disables complex movement and automatic carousels by default. Users can pause moving collections. Content remains visible without an entrance animation finishing. Event listeners, intersection observers and intervals have cleanup handlers.

The interface includes a skip link, labelled controls, visible focus rings, semantic headings, keyboard-operable tabs, native dialogs and form errors. Original scanned PDFs and source videos may have their own accessibility limits. Automated checks are recorded in the final implementation report; no full conformance certification is implied.

## Photography rules

Use the downloaded source images through `next/image`, with responsive `sizes`, intrinsic layout dimensions or fixed aspect-ratio containers and lazy loading outside priority content. Next.js is configured for AVIF/WebP output and approved image qualities. The hero is the deliberate exception to runtime image processing: responsive `<picture>` sources select pre-generated AVIF/WebP files from `public/images/hero/`, using its original school photographs. Original PDFs remain unchanged.

Only the first hero photograph is requested during initial loading, with explicit high priority. Remaining original slides mount as they are selected. Speculative link prefetch is disabled to keep navigation payloads from competing with the visible page. Offscreen editorial sections use native content visibility to limit startup layout work.

`scripts/optimize-hero.mjs` creates two widths (750px and 1600px) in each of AVIF and WebP for every original hero photo: 28 derived files. The 863 originals remain intact. Derived variant paths are attached to the original asset's inventory record; source SHA-256 values and category/usage/verification fields preserve provenance. Re-run this helper when an approved source slide changes, rather than relying on a cold production optimization request.

Do not substitute stock or generated people for actual Godson leadership, students or staff. Preserve the legacy collection even when its resolution is modest. The low-resolution source logo and small older photos should be replaced only with higher-quality originals supplied by the school, not regenerated approximations.
