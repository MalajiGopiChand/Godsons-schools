import { CmsElement } from '@/components/cms/managed';
import { CmsImage as Image } from '@/components/cms/managed';
import { CmsLink as Link } from '@/components/cms/managed';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ChevronRight,
  Download,
  Phone,
  Mail,
  MapPin,
  BookOpen,
  GraduationCap,
  Check,
} from 'lucide-react';
import { Facebook } from '@/components/facebook-icon';
import { allPages, getPage, siteUrl } from '@/lib/content';
import {
  AcademicJourney,
  Gallery,
  ImageRail,
  ResourceSearch,
  VideoCard,
} from '@/components/experiences';
import { getPublishedContent, getVisibleContent } from '@/lib/cms/public';
import { publicSchool } from '@/lib/cms/content';
import { EnquiryForm } from '@/components/enquiry-form';
import { enquiryEnabled } from '@/lib/enquiry';
import { sessionFor } from '@/lib/cms/auth';

type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export const dynamicParams = true;
export function generateStaticParams() {
  return [...new Set(allPages.map((p) => p.route))].map((route) => ({
    slug: route.slice(1).split('/'),
  }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = '/' + (await params).slug.join('/');
  const cms = await getPublishedContent();
  const page = cms.metadata[route] || allPages.find((p) => p.route === route);
  return {
    title:
      page?.title ||
      cms.extraAlbums.find((a) => route === '/gallery/albums/' + a.slug)?.title ||
      'School information',
    description:
      cms.metadata[route]?.description ||
      getPage(route)?.dek ||
      'Explore ' + (page?.title || 'information') + ' at Godson Public School, Surapet, Chennai.',
    alternates: { canonical: route },
  };
}
function Breadcrumb({ title, route }: { title: string; route: string }) {
  const pieces = route.split('/').filter(Boolean);
  const hierarchy = [
    { name: 'Home', item: siteUrl() + '/' },
    ...(pieces.length > 1
      ? [{ name: pieces[0].replaceAll('-', ' '), item: siteUrl() + '/' + pieces[0] }]
      : []),
    { name: title, item: siteUrl() + route },
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: hierarchy.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      ...item,
    })),
  };
  return (
    <>
      <CmsElement
        as="nav"
        cmsScope="pages"
        className="breadcrumb container"
        aria-label="Breadcrumb"
      >
        <Link cmsScope="pages" prefetch={false} href="/">
          Home
        </Link>
        {pieces.length > 1 ? (
          <>
            <ChevronRight size={13} />
            <Link cmsScope="pages" prefetch={false} href={'/' + pieces[0]}>
              {pieces[0].replaceAll('-', ' ')}
            </Link>
          </>
        ) : null}
        <ChevronRight size={13} />
        <CmsElement as="span" cmsScope="pages" aria-current="page">
          {title}
        </CmsElement>
      </CmsElement>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }}
      />
    </>
  );
}
function PageHead({
  eyebrow,
  title,
  dek,
  image,
}: {
  eyebrow: string;
  title: string;
  dek: string;
  image?: string;
}) {
  return (
    <CmsElement
      as="div"
      cmsScope="pages"
      className={'interior-head ' + (image ? 'with-image' : '')}
    >
      <CmsElement as="div" cmsScope="pages" className="container">
        <CmsElement as="div" cmsScope="pages">
          <CmsElement as="span" cmsScope="pages" className="eyebrow">
            {eyebrow}
          </CmsElement>
          <CmsElement as="h1" cmsScope="pages">
            {title}
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            {dek}
          </CmsElement>
        </CmsElement>
        {image ? (
          <CmsElement as="div" cmsScope="pages" className="interior-head-image">
            <Image
              cmsScope="pages"
              src={image}
              fill
              sizes="(max-width: 760px) 100vw, 45vw"
              alt={title + ' at Godson Public School'}
              preload
            />
          </CmsElement>
        ) : null}
      </CmsElement>
    </CmsElement>
  );
}
async function Related({ route }: { route: string }) {
  const { navigation, schoolInfo } = (await getVisibleContent()).collections;
  const group = navigation.find((g) => route.startsWith(g.href));
  return (
    <CmsElement as="aside" cmsScope="pages" className="related-nav">
      <CmsElement as="span" cmsScope="pages" className="eyebrow">
        EXPLORE {group?.title || 'GODSON'}
      </CmsElement>
      {group?.links.map(([label, href]) => (
        <Link
          cmsScope="pages"
          prefetch={false}
          href={href}
          className={route === href ? 'active' : ''}
          key={href}
        >
          {label}
          <ChevronRight size={14} />
        </Link>
      ))}
      <CmsElement as="div" cmsScope="pages" className="need-help">
        <Phone size={23} />
        <CmsElement as="h3" cmsScope="pages">
          A question?
          <CmsElement as="br" cmsScope="pages" />
          We’re here to help.
        </CmsElement>
        <CmsElement as="a" cmsScope="pages" href={schoolInfo.phoneHref}>
          {schoolInfo.phone}
        </CmsElement>
        <Link cmsScope="pages" prefetch={false} href="/contact">
          Contact the school
        </Link>
      </CmsElement>
    </CmsElement>
  );
}
async function Documents({ only }: { only?: string }) {
  const content = publicSchool(await getVisibleContent());
  return (
    <CmsElement as="div" cmsScope="pages" className="document-list">
      {content.documents
        .filter((d) => !only || (d.title + ' ' + d.category).toLowerCase().includes(only))
        .map((d, i) => (
          <CmsElement
            as="a"
            cmsScope="pages"
            key={d.href + i}
            href={d.href}
            target="_blank"
            rel="noreferrer"
          >
            <Download size={21} />
            <CmsElement as="span" cmsScope="pages">
              <CmsElement as="strong" cmsScope="pages">
                {d.title}
              </CmsElement>
              <CmsElement as="small" cmsScope="pages">
                {d.category} · PDF{d.available ? ' · Download' : ' · Original source'}
              </CmsElement>
            </CmsElement>
            <CmsElement as="span" cmsScope="pages" className="document-action">
              View PDF
            </CmsElement>
          </CmsElement>
        ))}
    </CmsElement>
  );
}
function IntroLinks({ items }: { items: { href: string; title: string; text?: string }[] }) {
  return (
    <CmsElement as="div" cmsScope="pages" className="directory-grid">
      {items.map((i) => (
        <Link cmsScope="pages" prefetch={false} href={i.href} key={i.href}>
          <CmsElement as="h2" cmsScope="pages">
            {i.title}
            <CmsElement as="span" cmsScope="pages">
              ↗
            </CmsElement>
          </CmsElement>
          {i.text ? (
            <CmsElement as="p" cmsScope="pages">
              {i.text}
            </CmsElement>
          ) : null}
        </Link>
      ))}
    </CmsElement>
  );
}
const faqs = [
  [
    'How do I apply for admission?',
    'Obtain the prescribed application form from the school office, complete every required field and return it with the supporting documents. The office will advise on the assessment and next steps.',
  ],
  [
    'Which documents are mentioned in the school’s admission policy?',
    'The published policy mentions a birth certificate, transfer certificate and, where applicable, a mark list and community certificate. Requirements vary by class and previous school. Contact the office for the current checklist.',
  ],
  [
    'Does an enquiry confirm a place?',
    'No. An enquiry begins a conversation. Admission depends on the school’s process, assessment and seat availability.',
  ],
  [
    'Which senior secondary groups are offered?',
    'The published HSC page lists five science and commerce subject combinations. See the senior secondary page for the complete table and contact the school to confirm current availability.',
  ],
  [
    'Can we visit the campus?',
    'Please contact the school office or submit a campus visit enquiry. Dates and times are requests and must be confirmed by the school.',
  ],
  [
    'Where can I find the current fees and calendar?',
    'The public disclosure page contains the school’s published fee and academic calendar PDFs. The available files are labelled 2025–2026, so please ask the office for the current academic year.',
  ],
];
export default async function SchoolPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const cms = await getVisibleContent();
  const content = publicSchool(cms);
  const searchItems = [
    ...allPages,
    ...content.albums.map((a) => ({
      route: '/gallery/albums/' + a.slug,
      title: a.title,
      text: a.title,
    })),
  ]
    .filter(
      (p, i, arr) =>
        cms.metadata[p.route]?.visible !== false && arr.findIndex((x) => x.route === p.route) === i,
    )
    .map((p) => ({
      ...p,
      title: cms.metadata[p.route]?.title || p.title,
      text:
        p.text +
        ' ' +
        Object.entries(cms.fields)
          .filter(([key]) => key.split('|')[1] === p.route)
          .map(([, v]) => v.replace(/<[^>]+>/g, ' '))
          .join(' '),
    }));
  searchItems.push(
    ...content.documents.map((d) => ({ route: d.href, title: d.title, text: d.category })),
  );
  const { facilities, programmes, schoolInfo, navigation } = cms.collections;
  const route = '/' + slug.join('/');
  const found =
    allPages.find((p) => p.route === route) ||
    content.albums
      .map((a) => ({ route: '/gallery/albums/' + a.slug, title: a.title, text: a.title }))
      .find((p) => p.route === route);
  if (cms.metadata[route]?.visible === false && !(await sessionFor())) notFound();
  if (!found) notFound();
  const migrated = getPage(route);
  let body: React.ReactNode;
  if (route === '/about' || route === '/about/founder')
    body = (
      <>
        <PageHead
          eyebrow="WELCOME TO OUR COMMUNITY"
          title={
            route.endsWith('founder')
              ? 'A vision that became a school.'
              : 'A place to learn. A place to belong.'
          }
          dek="Rooted in Surapet, Chennai. Growing with purpose since 2011."
          image="/images/legacy/images-image-facl-school.jpg"
        />
        <CmsElement as="section" cmsScope="pages" className="section container about-story">
          <CmsElement as="div" cmsScope="pages">
            <CmsElement as="span" cmsScope="pages" className="eyebrow">
              OUR STORY
            </CmsElement>
            <CmsElement as="h2" cmsScope="pages">
              Education for the whole child.
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="pages" className="prose">
            <CmsElement as="p" cmsScope="pages" className="lead">
              Godson Public School was launched in the academic year 2011–2012, with Kindergarten
              and Classes I to VII, to serve children in the neighbourhood of Surapet.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              The school grew from the vision of Dr. Paul Renganathan. Its purpose is to provide a
              stimulating environment in which children develop academically, morally,
              intellectually, physically, socially and emotionally.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              The school is a self-financing institution supported by its parent body, World Bible
              School, Chennai–94. Its published history emphasises accessible education, equipped
              laboratories, furnished classrooms and a varied library.
            </CmsElement>
            <Link cmsScope="pages" prefetch={false} href="/about/history" className="text-link">
              Read the complete school history
            </Link>
          </CmsElement>
        </CmsElement>
        <CmsElement as="div" cmsScope="pages" className="container about-timeline">
          <CmsElement as="div" cmsScope="pages">
            <CmsElement as="strong" cmsScope="pages">
              2011–2012
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              A new school opens in Surapet, with Kindergarten and Classes I–VII.
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="pages">
            <CmsElement as="strong" cmsScope="pages">
              A growing journey
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              The published school timings now cover Pre-KG through Class XII.
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="pages">
            <CmsElement as="strong" cmsScope="pages">
              Our purpose
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              “Shaping the world by the power of Truth.”
            </CmsElement>
          </CmsElement>
        </CmsElement>
        <CmsElement as="section" cmsScope="pages" className="section container">
          <IntroLinks items={navigation[0].links.map(([title, href]) => ({ title, href }))} />
        </CmsElement>
      </>
    );
  else if (route === '/about/vision-mission')
    body = (
      <>
        <PageHead
          eyebrow="OUR VISION & PURPOSE"
          title="Shaping the world by the power of Truth."
          dek="Knowledge, character and a sense of responsibility — growing together."
        />
        <CmsElement as="section" cmsScope="pages" className="section container vision-detail">
          <CmsElement as="h2" cmsScope="pages">
            A complete education.
            <CmsElement as="br" cmsScope="pages" />A lasting foundation.
          </CmsElement>
          <CmsElement as="div" cmsScope="pages" className="prose">
            <CmsElement as="h2" cmsScope="pages">
              The aim of the school
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              The aim of Godson School is to provide a complete education to children which will
              enable them to develop positive relationship with others, promote their self esteem
              and also inculcate among the students the good qualities of discipline, dedication,
              devotion and discernment with team spirit by imparting systematic learning practices.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              It is our endeavour and wish that all children who pass through this institution to
              carry with them the pleasant memories of their early life here with us.
            </CmsElement>
            <CmsElement as="h2" cmsScope="pages">
              Our guiding belief
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              Godson’s published mission is grounded in “absolute trust and faith in God.” Its
              stated aim is to offer a complete education that develops positive relationships,
              self-esteem and team spirit.
            </CmsElement>
            <Link cmsScope="pages" prefetch={false} href="/about/history" className="text-link">
              Explore the school’s history and aim
            </Link>
          </CmsElement>
        </CmsElement>
      </>
    );
  else if (route === '/academics')
    body = (
      <>
        <PageHead
          eyebrow="THE GODSON ACADEMIC JOURNEY"
          title="Where curiosity becomes possibility."
          dek="A connected learning journey from Kindergarten to Class XII, with a focus on knowledge, character and discovery."
          image="/images/legacy/images-image-fac-class.jpg"
        />
        <CmsElement as="section" cmsScope="pages" className="section container">
          <AcademicJourney programmes={programmes} />
          <CmsElement as="div" cmsScope="pages" className="prose academic-note">
            <CmsElement as="h2" cmsScope="pages">
              Learning in the classroom. Growing beyond it.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              The school follows a CBSE curriculum. Its learning environment includes science and
              computer laboratories, a library, creative activities, physical education and field
              trips. Class availability and admission requirements should be confirmed with the
              school office.
            </CmsElement>
          </CmsElement>
          <IntroLinks
            items={[
              { title: 'School timings', href: '/academics/school-timings' },
              { title: 'Examinations & promotion', href: '/parents/examinations' },
              { title: 'Senior secondary subject groups', href: '/academics/senior-secondary' },
            ]}
          />
        </CmsElement>
      </>
    );
  else if (programmes.some((p) => route === '/academics/' + p.slug) && !migrated) {
    const p = programmes.find((p) => route === '/academics/' + p.slug)!;
    body = (
      <>
        <PageHead eyebrow={p.range} title={p.title} dek={p.description} image={p.image} />
        <CmsElement as="section" cmsScope="pages" className="section container article-layout">
          <Related route={route} />
          <CmsElement as="article" cmsScope="pages" className="prose">
            <CmsElement as="h2" cmsScope="pages">
              Learning, with room to grow.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              {p.description}
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              Godson’s school timings identify this stage as {p.range}. The school’s published
              approach combines academic development with character, practical learning, physical
              education and creative opportunities.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              For current class availability, subject details and the academic calendar, speak with
              the school office. Our team can help you understand the next steps.
            </CmsElement>
            <CmsElement as="h2" cmsScope="pages">
              A day at Godson
            </CmsElement>
            <IntroLinks
              items={[
                { title: 'View school timings', href: '/academics/school-timings' },
                { title: 'Explore school facilities', href: '/facilities' },
                { title: 'Discover campus life', href: '/campus-life' },
              ]}
            />
            <Link
              cmsScope="pages"
              prefetch={false}
              href="/admissions/enquiry"
              className="button button-blue"
            >
              Enquire about {p.title.toLowerCase()}
            </Link>
          </CmsElement>
        </CmsElement>
      </>
    );
  } else if (route === '/admissions')
    body = (
      <>
        <PageHead
          eyebrow={'ADMISSIONS ' + schoolInfo.admissionYear}
          title="A brighter future begins here."
          dek="A caring community. A purposeful education. Let’s find out if Godson is the right place for your family."
          image="/images/legacy/images-image-slider-04.jpg"
        />
        <CmsElement as="section" cmsScope="pages" className="section container admissions-layout">
          <CmsElement as="div" cmsScope="pages">
            <CmsElement as="span" cmsScope="pages" className="eyebrow">
              YOUR NEXT STEPS
            </CmsElement>
            <CmsElement as="h2" cmsScope="pages">
              A conversation today.
              <CmsElement as="br" cmsScope="pages" />A new beginning tomorrow.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages" className="lead">
              The school welcomes girls and boys, subject to the availability of seats and the
              published admission procedure.
            </CmsElement>
            <CmsElement as="ol" cmsScope="pages" className="admission-steps">
              <CmsElement as="li" cmsScope="pages">
                <CmsElement as="h3" cmsScope="pages">
                  Get to know Godson
                </CmsElement>
                <CmsElement as="p" cmsScope="pages">
                  Explore our academics, campus and school community. Call the office with your
                  questions.
                </CmsElement>
              </CmsElement>
              <CmsElement as="li" cmsScope="pages">
                <CmsElement as="h3" cmsScope="pages">
                  Collect your application
                </CmsElement>
                <CmsElement as="p" cmsScope="pages">
                  Obtain the prescribed form from the school office. Ask for the current document
                  checklist and submission dates.
                </CmsElement>
              </CmsElement>
              <CmsElement as="li" cmsScope="pages">
                <CmsElement as="h3" cmsScope="pages">
                  Complete the school’s process
                </CmsElement>
                <CmsElement as="p" cmsScope="pages">
                  Submit the completed application with supporting documents. The school will advise
                  on assessment, placement and availability.
                </CmsElement>
              </CmsElement>
            </CmsElement>
            <Link
              cmsScope="pages"
              prefetch={false}
              href="/admissions/procedure"
              className="text-link"
            >
              Read the full admission & withdrawal policy
            </Link>
            <CmsElement as="div" cmsScope="pages" className="admission-downloads">
              <CmsElement as="h3" cmsScope="pages">
                Before you apply
              </CmsElement>
              <Link cmsScope="pages" prefetch={false} href="/admissions/prospectus">
                <Download size={19} />
                School prospectus & application
              </Link>
              <Link cmsScope="pages" prefetch={false} href="/mandatory-public-disclosure">
                <BookOpen size={19} />
                Fees, calendar & official information
              </Link>
            </CmsElement>
          </CmsElement>
          <EnquiryForm online={enquiryEnabled()} />
        </CmsElement>
        <CmsElement as="section" cmsScope="pages" className="section faq-section">
          <CmsElement as="div" cmsScope="pages" className="container">
            <CmsElement as="span" cmsScope="pages" className="eyebrow">
              A FEW HELPFUL ANSWERS
            </CmsElement>
            <CmsElement as="h2" cmsScope="pages">
              Questions, answered.
            </CmsElement>
            <FAQ />
          </CmsElement>
        </CmsElement>
      </>
    );
  else if (route === '/admissions/enquiry')
    body = (
      <>
        <PageHead
          eyebrow="WE’D LOVE TO HEAR FROM YOU"
          title="Let’s begin your Godson journey."
          dek="Tell us what you would like to know. The school office is here to help."
        />
        <CmsElement as="section" cmsScope="pages" className="section container enquiry-layout">
          <CmsElement as="div" cmsScope="pages">
            <GraduationCap size={46} strokeWidth={1} />
            <CmsElement as="h2" cmsScope="pages">
              A thoughtful first step.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              Ask about availability, the admission process or a visit to our school.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages" className="contact-lines">
              <CmsElement as="a" cmsScope="pages" href={schoolInfo.phoneHref}>
                {schoolInfo.phone}
              </CmsElement>
              <CmsElement as="a" cmsScope="pages" href={schoolInfo.mobileHref}>
                {schoolInfo.mobile}
              </CmsElement>
              <CmsElement as="a" cmsScope="pages" href={'mailto:' + schoolInfo.email}>
                {schoolInfo.email}
              </CmsElement>
            </CmsElement>
            <Link
              cmsScope="pages"
              prefetch={false}
              href="/admissions/procedure"
              className="text-link"
            >
              Admission & withdrawal guidance
            </Link>
          </CmsElement>
          <EnquiryForm online={enquiryEnabled()} />
        </CmsElement>
      </>
    );
  else if (route === '/admissions/faq')
    body = (
      <>
        <PageHead
          eyebrow="ADMISSION QUESTIONS"
          title="A little clarity for your next step."
          dek="Helpful answers, grounded in the school’s published admission information."
        />
        <CmsElement as="section" cmsScope="pages" className="section container narrow">
          <FAQ />
          <Link cmsScope="pages" prefetch={false} href="/contact" className="button button-blue">
            Talk to the school office
          </Link>
        </CmsElement>
      </>
    );
  else if (route === '/campus-life' || route === '/campus-life/sports')
    body = (
      <>
        <PageHead
          eyebrow="LIFE AT GODSON"
          title={
            route.endsWith('sports')
              ? 'Play. Participate. Belong.'
              : 'So much more than a school day.'
          }
          dek="The friendships, interests and shared experiences that make a school community."
          image={
            route.endsWith('sports')
              ? '/images/legacy/images-image-scrol5.jpg'
              : '/images/legacy/images-image-dance-1.jpg'
          }
        />
        <CmsElement as="section" cmsScope="pages" className="section container">
          <CmsElement as="div" cmsScope="pages" className="editorial-split">
            <CmsElement as="h2" cmsScope="pages">
              Discover what
              <CmsElement as="br" cmsScope="pages" />
              makes you, you.
            </CmsElement>
            <CmsElement as="div" cmsScope="pages" className="prose">
              <CmsElement as="p" cmsScope="pages">
                School life includes creative competitions, music, storytelling, drawing, painting,
                vegetable carving, elocution, essay writing and Thirukkural activities.
              </CmsElement>
              <CmsElement as="p" cmsScope="pages">
                Godson’s sports facilities support Kho-Kho, Kabaddi, Throw Ball, Tennikoit,
                Volleyball, yoga, meditation, aerobics, chess and carrom. Physical education is
                included in the school day. The school’s facilities policy explains that
                participation is compulsory except on valid medical grounds.
              </CmsElement>
              <CmsElement as="p" cmsScope="pages">
                Educational field trips, health check-ups and celebrations complement learning. The
                original activity tables are preserved in the clubs and competitions directory.
              </CmsElement>
            </CmsElement>
          </CmsElement>
          <IntroLinks
            items={[
              { title: 'Clubs & competitions', href: '/campus-life/clubs' },
              { title: 'School celebrations & events', href: '/events' },
              { title: 'Browse the photo albums', href: '/gallery/albums' },
            ]}
          />
          <ImageRail
            images={content.gallery
              .filter((im) => /sports-day|dance|Christmas/.test(im.src))
              .slice(0, 12)}
            title="Moments beyond the classroom"
          />
        </CmsElement>
      </>
    );
  else if (route.startsWith('/facilities/')) {
    let key = slug[1];
    if (['chemistry-lab', 'physics-lab', 'biology-lab'].includes(key)) key = 'science-labs';
    if (key === 'yoga') key = 'playground';
    const f = facilities.find((f) => f.slug === key);
    if (!f) notFound();
    const photo =
      key === 'science-labs'
        ? {
            'chemistry-lab': '/images/legacy/images-image-facility4.jpg',
            'biology-lab': '/images/legacy/images-image-fac-bio.jpg',
            'physics-lab': '/images/legacy/images-image-fac-phy.jpg',
          }[slug[1]] || f.image
        : f.image;
    body = (
      <>
        <PageHead eyebrow="SPACES FOR DISCOVERY" title={found.title} dek={f.title} image={photo} />
        <CmsElement as="section" cmsScope="pages" className="section container article-layout">
          <Related route={route} />
          <CmsElement as="article" cmsScope="pages" className="prose">
            <CmsElement as="h2" cmsScope="pages">
              {f.title}
            </CmsElement>
            <CmsElement as="p" cmsScope="pages" className="lead">
              {f.description}
            </CmsElement>
            {key === 'playground' ? (
              <CmsElement as="p" cmsScope="pages">
                Physical education supports fitness, physical competence, cognitive understanding
                and positive attitudes towards activity. Experienced trainers guide students during
                their allotted physical education periods.
              </CmsElement>
            ) : null}
            {key === 'library' ? (
              <CmsElement as="p" cmsScope="pages">
                Subjects include English, Tamil, Hindi, science, social sciences, mathematics,
                general knowledge, encyclopaedias, autobiography and children’s novels. Books are
                lent for home reading for a specified period.
              </CmsElement>
            ) : null}
            <CmsElement as="p" cmsScope="pages">
              Get in touch with the school to learn more about the facilities and arrange a campus
              visit.
            </CmsElement>
            <Link cmsScope="pages" prefetch={false} href="/contact" className="button button-blue">
              Plan a campus visit
            </Link>
            <IntroLinks
              items={facilities
                .filter((item) => item.slug !== f.slug)
                .map((item) => ({ title: item.name, href: '/facilities/' + item.slug }))}
            />
          </CmsElement>
        </CmsElement>
      </>
    );
  } else if (route === '/parents')
    body = (
      <>
        <PageHead
          eyebrow="FOR GODSON FAMILIES"
          title="Connected at every step."
          dek="School-day essentials, policies and official records, brought together for parents and guardians."
        />
        <CmsElement as="section" cmsScope="pages" className="section container">
          <ResourceSearch
            items={searchItems.filter(
              (p) =>
                p.route.startsWith('/parents') ||
                p.route.startsWith('/documents') ||
                p.route === '/academics/school-timings' ||
                p.route === '/mandatory-public-disclosure',
            )}
          />
        </CmsElement>
      </>
    );
  else if (route === '/contact')
    body = (
      <>
        <PageHead
          eyebrow="COME AND SAY HELLO"
          title="Find your way to Godson."
          dek="A conversation, a question or the start of a new school journey. We’re here to help."
        />
        <CmsElement as="section" cmsScope="pages" className="section container contact-layout">
          <CmsElement as="div" cmsScope="pages" className="contact-details">
            <CmsElement as="span" cmsScope="pages" className="eyebrow">
              OUR SCHOOL OFFICE
            </CmsElement>
            <CmsElement as="h2" cmsScope="pages">
              Let’s talk.
            </CmsElement>
            <CmsElement as="a" cmsScope="pages" href={schoolInfo.phoneHref}>
              <Phone />
              <CmsElement as="span" cmsScope="pages">
                <CmsElement as="small" cmsScope="pages">
                  TELEPHONE
                </CmsElement>
                {schoolInfo.phone}
              </CmsElement>
            </CmsElement>
            <CmsElement as="a" cmsScope="pages" href={schoolInfo.mobileHref}>
              <Phone />
              <CmsElement as="span" cmsScope="pages">
                <CmsElement as="small" cmsScope="pages">
                  MOBILE
                </CmsElement>
                {schoolInfo.mobile}
              </CmsElement>
            </CmsElement>
            <CmsElement as="a" cmsScope="pages" href={'mailto:' + schoolInfo.email}>
              <Mail />
              <CmsElement as="span" cmsScope="pages">
                <CmsElement as="small" cmsScope="pages">
                  EMAIL
                </CmsElement>
                {schoolInfo.email}
              </CmsElement>
            </CmsElement>
            <CmsElement
              as="a"
              cmsScope="pages"
              href={schoolInfo.directions}
              target="_blank"
              rel="noreferrer"
            >
              <MapPin />
              <CmsElement as="span" cmsScope="pages">
                <CmsElement as="small" cmsScope="pages">
                  VISIT OUR CAMPUS
                </CmsElement>
                {schoolInfo.address}
              </CmsElement>
            </CmsElement>
            <CmsElement
              as="a"
              cmsScope="pages"
              href={schoolInfo.facebook}
              target="_blank"
              rel="noreferrer"
            >
              <Facebook />
              <CmsElement as="span" cmsScope="pages">
                Connect with Godson on Facebook
              </CmsElement>
            </CmsElement>
            <CmsElement as="div" cmsScope="pages" className="contact-note">
              <Check size={20} />
              <CmsElement as="p" cmsScope="pages">
                Please contact the school office to confirm opening hours and campus visit
                availability.
              </CmsElement>
            </CmsElement>
          </CmsElement>
          <EnquiryForm kind="contact" online={enquiryEnabled()} />
        </CmsElement>
        <CmsElement as="section" cmsScope="pages" className="map-section container">
          <CmsElement as="div" cmsScope="pages">
            <CmsElement as="span" cmsScope="pages" className="eyebrow">
              SURAPET · CHENNAI
            </CmsElement>
            <CmsElement as="h2" cmsScope="pages">
              See you here.
            </CmsElement>
            <CmsElement
              as="a"
              cmsScope="pages"
              href={schoolInfo.directions}
              className="button button-blue"
              target="_blank"
              rel="noreferrer"
            >
              Get directions
            </CmsElement>
          </CmsElement>
          <CmsElement
            as="iframe"
            cmsScope="pages"
            title="Godson Public School location, Surapet, Chennai"
            src={content.map}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </CmsElement>
        <CmsElement as="section" cmsScope="pages" className="section container enquiry-layout">
          <CmsElement as="div" cmsScope="pages">
            <CmsElement as="span" cmsScope="pages" className="eyebrow">
              GET TO KNOW OUR SCHOOL
            </CmsElement>
            <CmsElement as="h2" cmsScope="pages">
              Plan a campus visit.
            </CmsElement>
            <CmsElement as="p" cmsScope="pages">
              Choose a preferred date and time. Our office will confirm availability before your
              visit.
            </CmsElement>
          </CmsElement>
          <EnquiryForm kind="visit" online={enquiryEnabled()} />
        </CmsElement>
      </>
    );
  else if (route === '/mandatory-public-disclosure')
    body = (
      <>
        <PageHead
          eyebrow="TRANSPARENCY & TRUST"
          title="Mandatory public disclosure."
          dek="Published school information and official documents, as provided by Godson Public School."
        />
        <CmsElement as="section" cmsScope="pages" className="section container disclosure-page">
          <CmsElement as="div" cmsScope="pages" className="disclosure-summary">
            <CmsElement as="div" cmsScope="pages">
              <CmsElement as="span" cmsScope="pages">
                CBSE AFFILIATION
              </CmsElement>
              <CmsElement as="strong" cmsScope="pages">
                1930368
              </CmsElement>
            </CmsElement>
            <CmsElement as="div" cmsScope="pages">
              <CmsElement as="span" cmsScope="pages">
                SCHOOL CODE
              </CmsElement>
              <CmsElement as="strong" cmsScope="pages">
                TN55303
              </CmsElement>
            </CmsElement>
            <CmsElement as="div" cmsScope="pages">
              <CmsElement as="span" cmsScope="pages">
                PRINCIPAL
              </CmsElement>
              <CmsElement as="strong" cmsScope="pages">
                Mrs. Archana Praveen
              </CmsElement>
              <CmsElement as="small" cmsScope="pages">
                M.A., B.Ed
              </CmsElement>
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="pages" className="information-note">
            These are the school’s published records. The fee structure and calendar currently
            available at the source are for 2025–2026. Contact the office for current records and
            certificate validity.
          </CmsElement>
          <CmsElement
            as="div"
            cmsScope="pages"
            className="disclosure-tables prose"
            dangerouslySetInnerHTML={{ __html: content.disclosure.html }}
          />
          <CmsElement as="div" cmsScope="pages" className="section-intro document-heading">
            <CmsElement as="div" cmsScope="pages">
              <CmsElement as="span" cmsScope="pages" className="eyebrow">
                OFFICIAL DOCUMENT LIBRARY
              </CmsElement>
              <CmsElement as="h2" cmsScope="pages">
                Read. Download. Refer.
              </CmsElement>
            </CmsElement>
          </CmsElement>
          <Documents only="public disclosure" />
          <CmsElement as="div" cmsScope="pages" className="information-note">
            The disclosure lists godsoncbse@gmail.com; the main school website lists
            godsonschoolcbse@gmail.com. Both source addresses are preserved here. For general
            enquiries, this website uses the main website’s contact email.
          </CmsElement>
          <CmsElement
            as="a"
            cmsScope="pages"
            href="https://youtu.be/M3lWzz6WTqI"
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Watch the school infrastructure inspection video
          </CmsElement>
        </CmsElement>
      </>
    );
  else if (route === '/gallery' || route === '/gallery/photos') {
    const search = await searchParams;
    body = (
      <>
        <PageHead
          eyebrow="OUR SCHOOL. OUR STORIES."
          title="Godson in pictures."
          dek="Every photo is a little part of our story. Explore the school’s complete collection of campus life, learning and celebrations."
        />
        <CmsElement as="section" cmsScope="pages" className="section container">
          <CmsElement as="div" cmsScope="pages" className="gallery-page-links">
            <Link cmsScope="pages" prefetch={false} href="/gallery/albums">
              Browse by album
            </Link>
            <Link cmsScope="pages" prefetch={false} href="/gallery/videos">
              Watch school videos
            </Link>
            <Link cmsScope="pages" prefetch={false} href="/gallery/glimpses-2023-2024">
              Glimpses 2023–2024
            </Link>
          </CmsElement>
          <Gallery
            images={content.gallery}
            initialPhoto={typeof search.photo === 'string' ? search.photo : undefined}
          />
        </CmsElement>
      </>
    );
  } else if (route === '/gallery/albums' || route === '/events') {
    const list = content.albums.filter((a) => a.images.length);
    body = (
      <>
        <PageHead
          eyebrow={route === '/events' ? 'EVENTS & CELEBRATIONS' : 'THE SCHOOL PHOTO ARCHIVE'}
          title={
            route === '/events' ? 'Moments worth remembering.' : 'A collection of school memories.'
          }
          dek="Explore the original school albums. Album titles are preserved from the school website; they are archival collections, rather than announcements of upcoming events."
        />
        <CmsElement as="section" cmsScope="pages" className="section container">
          <CmsElement as="div" cmsScope="pages" className="album-grid">
            {list.map((a) => (
              <Link
                cmsScope="pages"
                prefetch={false}
                href={'/gallery/albums/' + a.slug}
                key={a.slug}
              >
                <CmsElement as="div" cmsScope="pages">
                  <Image
                    cmsScope="pages"
                    src={a.images[0]}
                    fill
                    sizes="(max-width: 550px) 100vw, (max-width: 1000px) 50vw, 33vw"
                    alt={a.title + ' school album'}
                  />
                  <CmsElement as="span" cmsScope="pages">
                    {a.images.length} photographs
                  </CmsElement>
                </CmsElement>
                <CmsElement as="h2" cmsScope="pages">
                  {a.title}
                </CmsElement>
                <CmsElement as="span" cmsScope="pages" className="text-link">
                  Explore album
                </CmsElement>
              </Link>
            ))}
          </CmsElement>
        </CmsElement>
      </>
    );
  } else if (route.startsWith('/gallery/albums/')) {
    const album = content.albums.find((a) => a.slug === slug[2]);
    if (!album) notFound();
    const images = album.images
      .map((src) => content.gallery.find((im) => im.src === src))
      .filter((im): im is (typeof content.gallery)[number] => !!im);
    body = (
      <>
        <PageHead
          eyebrow="FROM THE GODSON PHOTO ARCHIVE"
          title={album.title}
          dek={
            'Explore ' +
            images.length +
            ' original photographs from the school’s ' +
            album.title +
            ' collection.'
          }
        />
        <CmsElement as="section" cmsScope="pages" className="section container">
          <Link cmsScope="pages" prefetch={false} className="text-link" href="/gallery/albums">
            Browse all albums
          </Link>
          <Gallery images={images} />
        </CmsElement>
      </>
    );
  } else if (route === '/gallery/videos')
    body = (
      <>
        <PageHead
          eyebrow="A CLOSER LOOK"
          title="Godson in motion."
          dek="Original school videos, shared by the school. Choose a story to watch."
        />
        <CmsElement as="section" cmsScope="pages" className="section container video-gallery">
          <VideoCard
            id="wlHxsXB34Kk"
            title="A glimpse of Godson"
            poster="/images/legacy/images-image-slider-02.jpg"
          />
          <VideoCard
            id="M3lWzz6WTqI"
            title="School infrastructure inspection"
            poster="/images/legacy/images-image-facl-school.jpg"
          />
          <CmsElement as="p" cmsScope="pages">
            Videos are hosted on YouTube. Playback availability and captions depend on the source
            publisher.
          </CmsElement>
        </CmsElement>
      </>
    );
  else if (route === '/search')
    body = (
      <>
        <PageHead
          eyebrow="FIND YOUR WAY"
          title="What would you like to discover?"
          dek="Search school pages, parent resources, facilities and official documents."
        />
        <CmsElement as="section" cmsScope="pages" className="section container">
          <ResourceSearch items={searchItems} />
        </CmsElement>
      </>
    );
  else if (route === '/privacy-policy')
    body = (
      <>
        <PageHead
          eyebrow="WEBSITE INFORMATION"
          title="Your privacy matters."
          dek="How this website handles enquiries and external services."
        />
        <CmsElement as="article" cmsScope="pages" className="section container narrow prose">
          <CmsElement as="h2" cmsScope="pages">
            Enquiries
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            The enquiry forms ask for a parent or guardian’s name, contact details, enquiry
            preferences and a message. Please do not provide sensitive student records, medical
            information or identity documents in these forms.
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            When online submission is enabled, details are stored in the school’s private enquiry
            inbox. Authorised school administrators can review and respond to your request.
            Short-lived, pseudonymous request limits help prevent abuse. The website does not
            maintain a public database of enquiries. The school controls the messages it receives;
            contact the office to ask about retention, correction or deletion.
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            When email preparation is shown, the form prepares a draft in your own email app. It
            does not submit an enquiry until you send that email.
          </CmsElement>
          <CmsElement as="h2" cmsScope="pages">
            External services
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            Google Maps loads on the contact page. YouTube video players load when you choose a
            video. Those providers may process connection information under their own privacy
            policies. Links to Facebook and Google Maps open those external services.
          </CmsElement>
          <CmsElement as="h2" cmsScope="pages">
            Website preferences
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            This website does not add advertising or analytics trackers. Essential browser
            functionality is used for navigation and form interaction. Administration uses essential
            sign-in cookies. No student login or payment data is collected.
          </CmsElement>
          <CmsElement as="h2" cmsScope="pages">
            Contact
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            For questions about an enquiry, email{' '}
            <CmsElement as="a" cmsScope="pages" href={'mailto:' + schoolInfo.email}>
              {schoolInfo.email}
            </CmsElement>{' '}
            or call{' '}
            <CmsElement as="a" cmsScope="pages" href={schoolInfo.phoneHref}>
              {schoolInfo.phone}
            </CmsElement>
            .
          </CmsElement>
        </CmsElement>
      </>
    );
  else if (route === '/accessibility')
    body = (
      <>
        <PageHead
          eyebrow="A WEBSITE FOR EVERYONE"
          title="Access to every possibility."
          dek="Designed to support clear, comfortable access to school information."
        />
        <CmsElement as="article" cmsScope="pages" className="section container narrow prose">
          <CmsElement as="h2" cmsScope="pages">
            Using this website
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            You can navigate with a keyboard, skip directly to the main content and use clearly
            labelled links and forms. Gallery viewers and menus support Escape to close. Academic
            tabs support the left and right arrow keys.
          </CmsElement>
          <CmsElement as="h2" cmsScope="pages">
            Motion and images
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            The website respects your device’s reduced-motion preference. Carousels include pause
            controls. School photographs include descriptions, and videos load only when selected.
          </CmsElement>
          <CmsElement as="h2" cmsScope="pages">
            Documents and videos
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            Official PDFs are preserved as supplied by the school and may contain scanned pages.
            Video captions depend on the original publisher. If you need an alternative format,
            please contact the school office.
          </CmsElement>
          <CmsElement as="h2" cmsScope="pages">
            Need assistance?
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            Contact{' '}
            <CmsElement as="a" cmsScope="pages" href={'mailto:' + schoolInfo.email}>
              {schoolInfo.email}
            </CmsElement>{' '}
            or{' '}
            <CmsElement as="a" cmsScope="pages" href={schoolInfo.phoneHref}>
              {schoolInfo.phone}
            </CmsElement>{' '}
            and describe the information you need.
          </CmsElement>
        </CmsElement>
      </>
    );
  else if (migrated) {
    const portrait = route.includes('principal') || route.includes('correspondent');
    body = (
      <>
        <PageHead
          eyebrow={
            portrait
              ? 'LEADERSHIP WITH PURPOSE'
              : route.startsWith('/parents')
                ? 'YOUR SCHOOL RESOURCE DIRECTORY'
                : 'DISCOVER GODSON'
          }
          title={migrated.title}
          dek={migrated.dek}
          image={portrait ? migrated.images[0] : undefined}
        />
        <CmsElement
          as="section"
          cmsScope="pages"
          className={
            'section container article-layout ' +
            (route === '/facilities' ? 'facilities-article' : '')
          }
        >
          <Related route={route} />
          <CmsElement as="article" cmsScope="pages">
            <CmsElement
              as="div"
              cmsScope="pages"
              className="prose legacy-content"
              dangerouslySetInnerHTML={{ __html: migrated.html }}
            />
            {route === '/admissions/procedure' ? (
              <CmsElement as="div" cmsScope="pages" className="information-note">
                This original policy includes a historical 2019–2020 admission reference. The
                homepage announces admissions for 2026–2027. Please confirm current fees, withdrawal
                terms and deadlines with the school office.
              </CmsElement>
            ) : null}
            {route === '/admissions/prospectus' ? (
              <CmsElement as="div" cmsScope="pages" className="document-list">
                {[
                  {
                    title: 'School prospectus',
                    href: '/documents/images-image-godson-prospects.pdf',
                  },
                  {
                    title: 'Original admission application (2019)',
                    href: '/documents/images-image-godson-application-2019.pdf',
                  },
                ].map((d) => (
                  <CmsElement
                    as="a"
                    cmsScope="pages"
                    href={d.href}
                    key={d.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download />
                    <CmsElement as="span" cmsScope="pages">
                      <CmsElement as="strong" cmsScope="pages">
                        {d.title}
                      </CmsElement>
                      <CmsElement as="small" cmsScope="pages">
                        Original school PDF · Confirm current requirements with the office
                      </CmsElement>
                    </CmsElement>
                  </CmsElement>
                ))}
              </CmsElement>
            ) : null}
            {migrated.images.length && !portrait ? (
              <CmsElement as="div" cmsScope="pages" className="article-images">
                {migrated.images.map((src, i) => (
                  <CmsElement
                    as="a"
                    cmsScope="pages"
                    href={src}
                    key={src}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Image
                      cmsScope="pages"
                      src={src}
                      width={720}
                      height={480}
                      alt={migrated.title + ' — original school photograph ' + (i + 1)}
                      style={{ height: 'auto' }}
                    />
                  </CmsElement>
                ))}
              </CmsElement>
            ) : null}
            {route === '/facilities' ? (
              <IntroLinks
                items={facilities.map((f) => ({ title: f.name, href: '/facilities/' + f.slug }))}
              />
            ) : null}
            {route === '/about/school-details' ? (
              <CmsElement as="div" cmsScope="pages" className="information-note">
                The records above include historical financial and infrastructure information. For
                current information, visit{' '}
                <Link cmsScope="pages" prefetch={false} href="/mandatory-public-disclosure">
                  Mandatory public disclosure
                </Link>{' '}
                or contact the school.
              </CmsElement>
            ) : null}
            <CmsElement as="div" cmsScope="pages" className="policy-contact">
              <BookOpen size={22} />
              <CmsElement as="div" cmsScope="pages">
                <CmsElement as="h3" cmsScope="pages">
                  Need help with this information?
                </CmsElement>
                <CmsElement as="p" cmsScope="pages">
                  For current policies and requirements, please contact the school office.
                </CmsElement>
                <Link cmsScope="pages" prefetch={false} href="/contact" className="text-link">
                  Talk to the school
                </Link>
              </CmsElement>
            </CmsElement>
          </CmsElement>
        </CmsElement>
      </>
    );
  } else notFound();
  return (
    <CmsElement as="main" cmsScope="pages" id="main">
      <Breadcrumb title={found.title} route={route} />
      {body}
    </CmsElement>
  );
}
function FAQ() {
  return (
    <CmsElement as="div" cmsScope="pages" className="faq-list">
      {faqs.map(([question, answer]) => (
        <CmsElement as="details" cmsScope="pages" key={question}>
          <CmsElement as="summary" cmsScope="pages">
            {question}
            <CmsElement as="span" cmsScope="pages">
              +
            </CmsElement>
          </CmsElement>
          <CmsElement as="p" cmsScope="pages">
            {answer}
          </CmsElement>
        </CmsElement>
      ))}
    </CmsElement>
  );
}
