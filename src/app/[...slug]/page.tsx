import Image from 'next/image';
import Link from 'next/link';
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
import {
  allPages,
  content,
  facilities,
  getPage,
  navigation,
  programmes,
  schoolInfo,
  searchItems,
  siteUrl,
} from '@/lib/content';
import {
  AcademicJourney,
  Gallery,
  ImageRail,
  ResourceSearch,
  VideoCard,
} from '@/components/experiences';
import { EnquiryForm } from '@/components/enquiry-form';
import { enquiryEnabled } from '@/lib/enquiry';

type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export const dynamicParams = false;
export function generateStaticParams() {
  return [...new Set(allPages.map((p) => p.route))].map((route) => ({
    slug: route.slice(1).split('/'),
  }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = '/' + (await params).slug.join('/');
  const page = allPages.find((p) => p.route === route);
  return {
    title: page?.title || 'School information',
    description:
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
      <nav className="breadcrumb container" aria-label="Breadcrumb">
        <Link prefetch={false} href="/">
          Home
        </Link>
        {pieces.length > 1 ? (
          <>
            <ChevronRight size={13} />
            <Link prefetch={false} href={'/' + pieces[0]}>
              {pieces[0].replaceAll('-', ' ')}
            </Link>
          </>
        ) : null}
        <ChevronRight size={13} />
        <span aria-current="page">{title}</span>
      </nav>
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
    <div className={'interior-head ' + (image ? 'with-image' : '')}>
      <div className="container">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{dek}</p>
        </div>
        {image ? (
          <div className="interior-head-image">
            <Image
              src={image}
              fill
              sizes="(max-width: 760px) 100vw, 45vw"
              alt={title + ' at Godson Public School'}
              preload
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
function Related({ route }: { route: string }) {
  const group = navigation.find((g) => route.startsWith(g.href));
  return (
    <aside className="related-nav">
      <span className="eyebrow">EXPLORE {group?.title || 'GODSON'}</span>
      {group?.links.map(([label, href]) => (
        <Link prefetch={false} href={href} className={route === href ? 'active' : ''} key={href}>
          {label}
          <ChevronRight size={14} />
        </Link>
      ))}
      <div className="need-help">
        <Phone size={23} />
        <h3>
          A question?
          <br />
          We’re here to help.
        </h3>
        <a href={schoolInfo.phoneHref}>{schoolInfo.phone}</a>
        <Link prefetch={false} href="/contact">
          Contact the school
        </Link>
      </div>
    </aside>
  );
}
function Documents({ only }: { only?: string }) {
  return (
    <div className="document-list">
      {content.documents
        .filter((d) => !only || (d.title + ' ' + d.category).toLowerCase().includes(only))
        .map((d, i) => (
          <a key={d.href + i} href={d.href} target="_blank" rel="noreferrer">
            <Download size={21} />
            <span>
              <strong>{d.title}</strong>
              <small>
                {d.category} · PDF{d.available ? ' · Download' : ' · Original source'}
              </small>
            </span>
            <span className="document-action">View PDF</span>
          </a>
        ))}
    </div>
  );
}
function IntroLinks({ items }: { items: { href: string; title: string; text?: string }[] }) {
  return (
    <div className="directory-grid">
      {items.map((i) => (
        <Link prefetch={false} href={i.href} key={i.href}>
          <h2>
            {i.title}
            <span>↗</span>
          </h2>
          {i.text ? <p>{i.text}</p> : null}
        </Link>
      ))}
    </div>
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
  const route = '/' + slug.join('/');
  const found = allPages.find((p) => p.route === route);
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
        <section className="section container about-story">
          <div>
            <span className="eyebrow">OUR STORY</span>
            <h2>Education for the whole child.</h2>
          </div>
          <div className="prose">
            <p className="lead">
              Godson Public School was launched in the academic year 2011–2012, with Kindergarten
              and Classes I to VII, to serve children in the neighbourhood of Surapet.
            </p>
            <p>
              The school grew from the vision of Dr. Paul Renganathan. Its purpose is to provide a
              stimulating environment in which children develop academically, morally,
              intellectually, physically, socially and emotionally.
            </p>
            <p>
              The school is a self-financing institution supported by its parent body, World Bible
              School, Chennai–94. Its published history emphasises accessible education, equipped
              laboratories, furnished classrooms and a varied library.
            </p>
            <Link prefetch={false} href="/about/history" className="text-link">
              Read the complete school history
            </Link>
          </div>
        </section>
        <div className="container about-timeline">
          <div>
            <strong>2011–2012</strong>
            <p>A new school opens in Surapet, with Kindergarten and Classes I–VII.</p>
          </div>
          <div>
            <strong>A growing journey</strong>
            <p>The published school timings now cover Pre-KG through Class XII.</p>
          </div>
          <div>
            <strong>Our purpose</strong>
            <p>“Shaping the world by the power of Truth.”</p>
          </div>
        </div>
        <section className="section container">
          <IntroLinks items={navigation[0].links.map(([title, href]) => ({ title, href }))} />
        </section>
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
        <section className="section container vision-detail">
          <h2>
            A complete education.
            <br />A lasting foundation.
          </h2>
          <div className="prose">
            <h2>The aim of the school</h2>
            <p>
              The aim of Godson School is to provide a complete education to children which will
              enable them to develop positive relationship with others, promote their self esteem
              and also inculcate among the students the good qualities of discipline, dedication,
              devotion and discernment with team spirit by imparting systematic learning practices.
            </p>
            <p>
              It is our endeavour and wish that all children who pass through this institution to
              carry with them the pleasant memories of their early life here with us.
            </p>
            <h2>Our guiding belief</h2>
            <p>
              Godson’s published mission is grounded in “absolute trust and faith in God.” Its
              stated aim is to offer a complete education that develops positive relationships,
              self-esteem and team spirit.
            </p>
            <Link prefetch={false} href="/about/history" className="text-link">
              Explore the school’s history and aim
            </Link>
          </div>
        </section>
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
        <section className="section container">
          <AcademicJourney programmes={programmes} />
          <div className="prose academic-note">
            <h2>Learning in the classroom. Growing beyond it.</h2>
            <p>
              The school follows a CBSE curriculum. Its learning environment includes science and
              computer laboratories, a library, creative activities, physical education and field
              trips. Class availability and admission requirements should be confirmed with the
              school office.
            </p>
          </div>
          <IntroLinks
            items={[
              { title: 'School timings', href: '/academics/school-timings' },
              { title: 'Examinations & promotion', href: '/parents/examinations' },
              { title: 'Senior secondary subject groups', href: '/academics/senior-secondary' },
            ]}
          />
        </section>
      </>
    );
  else if (programmes.some((p) => route === '/academics/' + p.slug) && !migrated) {
    const p = programmes.find((p) => route === '/academics/' + p.slug)!;
    body = (
      <>
        <PageHead eyebrow={p.range} title={p.title} dek={p.description} image={p.image} />
        <section className="section container article-layout">
          <Related route={route} />
          <article className="prose">
            <h2>Learning, with room to grow.</h2>
            <p>{p.description}</p>
            <p>
              Godson’s school timings identify this stage as {p.range}. The school’s published
              approach combines academic development with character, practical learning, physical
              education and creative opportunities.
            </p>
            <p>
              For current class availability, subject details and the academic calendar, speak with
              the school office. Our team can help you understand the next steps.
            </p>
            <h2>A day at Godson</h2>
            <IntroLinks
              items={[
                { title: 'View school timings', href: '/academics/school-timings' },
                { title: 'Explore school facilities', href: '/facilities' },
                { title: 'Discover campus life', href: '/campus-life' },
              ]}
            />
            <Link prefetch={false} href="/admissions/enquiry" className="button button-blue">
              Enquire about {p.title.toLowerCase()}
            </Link>
          </article>
        </section>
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
        <section className="section container admissions-layout">
          <div>
            <span className="eyebrow">YOUR NEXT STEPS</span>
            <h2>
              A conversation today.
              <br />A new beginning tomorrow.
            </h2>
            <p className="lead">
              The school welcomes girls and boys, subject to the availability of seats and the
              published admission procedure.
            </p>
            <ol className="admission-steps">
              <li>
                <h3>Get to know Godson</h3>
                <p>
                  Explore our academics, campus and school community. Call the office with your
                  questions.
                </p>
              </li>
              <li>
                <h3>Collect your application</h3>
                <p>
                  Obtain the prescribed form from the school office. Ask for the current document
                  checklist and submission dates.
                </p>
              </li>
              <li>
                <h3>Complete the school’s process</h3>
                <p>
                  Submit the completed application with supporting documents. The school will advise
                  on assessment, placement and availability.
                </p>
              </li>
            </ol>
            <Link prefetch={false} href="/admissions/procedure" className="text-link">
              Read the full admission & withdrawal policy
            </Link>
            <div className="admission-downloads">
              <h3>Before you apply</h3>
              <Link prefetch={false} href="/admissions/prospectus">
                <Download size={19} />
                School prospectus & application
              </Link>
              <Link prefetch={false} href="/mandatory-public-disclosure">
                <BookOpen size={19} />
                Fees, calendar & official information
              </Link>
            </div>
          </div>
          <EnquiryForm online={enquiryEnabled()} />
        </section>
        <section className="section faq-section">
          <div className="container">
            <span className="eyebrow">A FEW HELPFUL ANSWERS</span>
            <h2>Questions, answered.</h2>
            <FAQ />
          </div>
        </section>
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
        <section className="section container enquiry-layout">
          <div>
            <GraduationCap size={46} strokeWidth={1} />
            <h2>A thoughtful first step.</h2>
            <p>Ask about availability, the admission process or a visit to our school.</p>
            <p className="contact-lines">
              <a href={schoolInfo.phoneHref}>{schoolInfo.phone}</a>
              <a href={schoolInfo.mobileHref}>{schoolInfo.mobile}</a>
              <a href={'mailto:' + schoolInfo.email}>{schoolInfo.email}</a>
            </p>
            <Link prefetch={false} href="/admissions/procedure" className="text-link">
              Admission & withdrawal guidance
            </Link>
          </div>
          <EnquiryForm online={enquiryEnabled()} />
        </section>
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
        <section className="section container narrow">
          <FAQ />
          <Link prefetch={false} href="/contact" className="button button-blue">
            Talk to the school office
          </Link>
        </section>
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
        <section className="section container">
          <div className="editorial-split">
            <h2>
              Discover what
              <br />
              makes you, you.
            </h2>
            <div className="prose">
              <p>
                School life includes creative competitions, music, storytelling, drawing, painting,
                vegetable carving, elocution, essay writing and Thirukkural activities.
              </p>
              <p>
                Godson’s sports facilities support Kho-Kho, Kabaddi, Throw Ball, Tennikoit,
                Volleyball, yoga, meditation, aerobics, chess and carrom. Physical education is
                included in the school day. The school’s facilities policy explains that
                participation is compulsory except on valid medical grounds.
              </p>
              <p>
                Educational field trips, health check-ups and celebrations complement learning. The
                original activity tables are preserved in the clubs and competitions directory.
              </p>
            </div>
          </div>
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
        </section>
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
        <section className="section container article-layout">
          <Related route={route} />
          <article className="prose">
            <h2>{f.title}</h2>
            <p className="lead">{f.description}</p>
            {key === 'playground' ? (
              <p>
                Physical education supports fitness, physical competence, cognitive understanding
                and positive attitudes towards activity. Experienced trainers guide students during
                their allotted physical education periods.
              </p>
            ) : null}
            {key === 'library' ? (
              <p>
                Subjects include English, Tamil, Hindi, science, social sciences, mathematics,
                general knowledge, encyclopaedias, autobiography and children’s novels. Books are
                lent for home reading for a specified period.
              </p>
            ) : null}
            <p>
              Get in touch with the school to learn more about the facilities and arrange a campus
              visit.
            </p>
            <Link prefetch={false} href="/contact" className="button button-blue">
              Plan a campus visit
            </Link>
            <IntroLinks
              items={facilities
                .filter((item) => item.slug !== f.slug)
                .map((item) => ({ title: item.name, href: '/facilities/' + item.slug }))}
            />
          </article>
        </section>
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
        <section className="section container">
          <ResourceSearch
            items={searchItems.filter(
              (p) =>
                p.route.startsWith('/parents') ||
                p.route.startsWith('/documents') ||
                p.route === '/academics/school-timings' ||
                p.route === '/mandatory-public-disclosure',
            )}
          />
        </section>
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
        <section className="section container contact-layout">
          <div className="contact-details">
            <span className="eyebrow">OUR SCHOOL OFFICE</span>
            <h2>Let’s talk.</h2>
            <a href={schoolInfo.phoneHref}>
              <Phone />
              <span>
                <small>TELEPHONE</small>
                {schoolInfo.phone}
              </span>
            </a>
            <a href={schoolInfo.mobileHref}>
              <Phone />
              <span>
                <small>MOBILE</small>
                {schoolInfo.mobile}
              </span>
            </a>
            <a href={'mailto:' + schoolInfo.email}>
              <Mail />
              <span>
                <small>EMAIL</small>
                {schoolInfo.email}
              </span>
            </a>
            <a href={schoolInfo.directions} target="_blank" rel="noreferrer">
              <MapPin />
              <span>
                <small>VISIT OUR CAMPUS</small>
                {schoolInfo.address}
              </span>
            </a>
            <a href={schoolInfo.facebook} target="_blank" rel="noreferrer">
              <Facebook />
              <span>Connect with Godson on Facebook</span>
            </a>
            <div className="contact-note">
              <Check size={20} />
              <p>
                Please contact the school office to confirm opening hours and campus visit
                availability.
              </p>
            </div>
          </div>
          <EnquiryForm kind="contact" online={enquiryEnabled()} />
        </section>
        <section className="map-section container">
          <div>
            <span className="eyebrow">SURAPET · CHENNAI</span>
            <h2>See you here.</h2>
            <a
              href={schoolInfo.directions}
              className="button button-blue"
              target="_blank"
              rel="noreferrer"
            >
              Get directions
            </a>
          </div>
          <iframe
            title="Godson Public School location, Surapet, Chennai"
            src={content.map}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
        <section className="section container enquiry-layout">
          <div>
            <span className="eyebrow">GET TO KNOW OUR SCHOOL</span>
            <h2>Plan a campus visit.</h2>
            <p>
              Choose a preferred date and time. Our office will confirm availability before your
              visit.
            </p>
          </div>
          <EnquiryForm kind="visit" online={enquiryEnabled()} />
        </section>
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
        <section className="section container disclosure-page">
          <div className="disclosure-summary">
            <div>
              <span>CBSE AFFILIATION</span>
              <strong>1930368</strong>
            </div>
            <div>
              <span>SCHOOL CODE</span>
              <strong>TN55303</strong>
            </div>
            <div>
              <span>PRINCIPAL</span>
              <strong>Mrs. Archana Praveen</strong>
              <small>M.A., B.Ed</small>
            </div>
          </div>
          <div className="information-note">
            These are the school’s published records. The fee structure and calendar currently
            available at the source are for 2025–2026. Contact the office for current records and
            certificate validity.
          </div>
          <div
            className="disclosure-tables prose"
            dangerouslySetInnerHTML={{ __html: content.disclosure.html }}
          />
          <div className="section-intro document-heading">
            <div>
              <span className="eyebrow">OFFICIAL DOCUMENT LIBRARY</span>
              <h2>Read. Download. Refer.</h2>
            </div>
          </div>
          <Documents only="public disclosure" />
          <div className="information-note">
            The disclosure lists godsoncbse@gmail.com; the main school website lists
            godsonschoolcbse@gmail.com. Both source addresses are preserved here. For general
            enquiries, this website uses the main website’s contact email.
          </div>
          <a
            href="https://youtu.be/M3lWzz6WTqI"
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Watch the school infrastructure inspection video
          </a>
        </section>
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
        <section className="section container">
          <div className="gallery-page-links">
            <Link prefetch={false} href="/gallery/albums">
              Browse by album
            </Link>
            <Link prefetch={false} href="/gallery/videos">
              Watch school videos
            </Link>
            <Link prefetch={false} href="/gallery/glimpses-2023-2024">
              Glimpses 2023–2024
            </Link>
          </div>
          <Gallery
            images={content.gallery}
            initialPhoto={typeof search.photo === 'string' ? search.photo : undefined}
          />
        </section>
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
        <section className="section container">
          <div className="album-grid">
            {list.map((a) => (
              <Link prefetch={false} href={'/gallery/albums/' + a.slug} key={a.slug}>
                <div>
                  <Image
                    src={a.images[0]}
                    fill
                    sizes="(max-width: 550px) 100vw, (max-width: 1000px) 50vw, 33vw"
                    alt={a.title + ' school album'}
                  />
                  <span>{a.images.length} photographs</span>
                </div>
                <h2>{a.title}</h2>
                <span className="text-link">Explore album</span>
              </Link>
            ))}
          </div>
        </section>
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
        <section className="section container">
          <Link prefetch={false} className="text-link" href="/gallery/albums">
            Browse all albums
          </Link>
          <Gallery images={images} />
        </section>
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
        <section className="section container video-gallery">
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
          <p>
            Videos are hosted on YouTube. Playback availability and captions depend on the source
            publisher.
          </p>
        </section>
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
        <section className="section container">
          <ResourceSearch items={searchItems} />
        </section>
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
        <article className="section container narrow prose">
          <h2>Enquiries</h2>
          <p>
            The enquiry forms ask for a parent or guardian’s name, contact details, enquiry
            preferences and a message. Please do not provide sensitive student records, medical
            information or identity documents in these forms.
          </p>
          <p>
            When online delivery is enabled, details are sent to the school office through Resend.
            Short-lived, pseudonymous request limits use Upstash Redis to prevent abuse. The website
            does not maintain a public database of enquiries. The school controls the messages it
            receives; contact the office to ask about retention, correction or deletion.
          </p>
          <p>
            When email preparation is shown, the form prepares a draft in your own email app. It
            does not submit an enquiry until you send that email.
          </p>
          <h2>External services</h2>
          <p>
            Google Maps loads on the contact page. YouTube video players load when you choose a
            video. Those providers may process connection information under their own privacy
            policies. Links to Facebook and Google Maps open those external services.
          </p>
          <h2>Website preferences</h2>
          <p>
            This website does not add advertising or analytics trackers. Essential browser
            functionality is used for navigation and form interaction. No student login or payment
            data is collected.
          </p>
          <h2>Contact</h2>
          <p>
            For questions about an enquiry, email{' '}
            <a href={'mailto:' + schoolInfo.email}>{schoolInfo.email}</a> or call{' '}
            <a href={schoolInfo.phoneHref}>{schoolInfo.phone}</a>.
          </p>
        </article>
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
        <article className="section container narrow prose">
          <h2>Using this website</h2>
          <p>
            You can navigate with a keyboard, skip directly to the main content and use clearly
            labelled links and forms. Gallery viewers and menus support Escape to close. Academic
            tabs support the left and right arrow keys.
          </p>
          <h2>Motion and images</h2>
          <p>
            The website respects your device’s reduced-motion preference. Carousels include pause
            controls. School photographs include descriptions, and videos load only when selected.
          </p>
          <h2>Documents and videos</h2>
          <p>
            Official PDFs are preserved as supplied by the school and may contain scanned pages.
            Video captions depend on the original publisher. If you need an alternative format,
            please contact the school office.
          </p>
          <h2>Need assistance?</h2>
          <p>
            Contact <a href={'mailto:' + schoolInfo.email}>{schoolInfo.email}</a> or{' '}
            <a href={schoolInfo.phoneHref}>{schoolInfo.phone}</a> and describe the information you
            need.
          </p>
        </article>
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
        <section
          className={
            'section container article-layout ' +
            (route === '/facilities' ? 'facilities-article' : '')
          }
        >
          <Related route={route} />
          <article>
            <div
              className="prose legacy-content"
              dangerouslySetInnerHTML={{ __html: migrated.html }}
            />
            {route === '/admissions/procedure' ? (
              <div className="information-note">
                This original policy includes a historical 2019–2020 admission reference. The
                homepage announces admissions for 2026–2027. Please confirm current fees, withdrawal
                terms and deadlines with the school office.
              </div>
            ) : null}
            {route === '/admissions/prospectus' ? (
              <div className="document-list">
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
                  <a href={d.href} key={d.href} target="_blank" rel="noreferrer">
                    <Download />
                    <span>
                      <strong>{d.title}</strong>
                      <small>
                        Original school PDF · Confirm current requirements with the office
                      </small>
                    </span>
                  </a>
                ))}
              </div>
            ) : null}
            {migrated.images.length && !portrait ? (
              <div className="article-images">
                {migrated.images.map((src, i) => (
                  <a href={src} key={src} target="_blank" rel="noreferrer">
                    <Image
                      src={src}
                      width={720}
                      height={480}
                      alt={migrated.title + ' — original school photograph ' + (i + 1)}
                      style={{ height: 'auto' }}
                    />
                  </a>
                ))}
              </div>
            ) : null}
            {route === '/facilities' ? (
              <IntroLinks
                items={facilities.map((f) => ({ title: f.name, href: '/facilities/' + f.slug }))}
              />
            ) : null}
            {route === '/about/school-details' ? (
              <div className="information-note">
                The records above include historical financial and infrastructure information. For
                current information, visit{' '}
                <Link prefetch={false} href="/mandatory-public-disclosure">
                  Mandatory public disclosure
                </Link>{' '}
                or contact the school.
              </div>
            ) : null}
            <div className="policy-contact">
              <BookOpen size={22} />
              <div>
                <h3>Need help with this information?</h3>
                <p>For current policies and requirements, please contact the school office.</p>
                <Link prefetch={false} href="/contact" className="text-link">
                  Talk to the school
                </Link>
              </div>
            </div>
          </article>
        </section>
      </>
    );
  } else notFound();
  return (
    <main id="main">
      <Breadcrumb title={found.title} route={route} />
      {body}
    </main>
  );
}
function FAQ() {
  return (
    <div className="faq-list">
      {faqs.map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <span>+</span>
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}
