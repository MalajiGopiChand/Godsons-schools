import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  BookOpen,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Phone,
  Mail,
  FlaskConical,
  Palette,
} from 'lucide-react';
import { Hero } from '@/components/hero';
import {
  AcademicJourney,
  CampusExperience,
  ImageRail,
  MovingType,
  Reveal,
  VideoCard,
} from '@/components/experiences';
import { content, facilities, pathways, programmes, schoolInfo } from '@/lib/content';

export const metadata: Metadata = { alternates: { canonical: '/' } };
const journeyIcons = [GraduationCap, HeartHandshake, Palette, FlaskConical, BookOpen, MapPin];
export default function Home() {
  const railNames = [
    'Main building',
    'School entrance',
    'Computer laboratory',
    'Library',
    'Playground',
    'Yoga class',
    'Classroom',
    'Staff room',
    'School office',
    'School office',
  ];
  const campusRail = Array.from({ length: 10 }, (_, i) => ({
    src: '/images/legacy/images-image-scrol' + (i + 1) + '.jpg',
    alt: railNames[i] + ' at Godson Public School',
    album: railNames[i],
    width: 240,
    height: 218,
  }));
  const homeArchive = content.homeImages
    .filter((src) => !src.includes('logo') && !src.includes('favicon') && !src.includes('scrol'))
    .map((src) => content.gallery.find((im) => im.src === src))
    .filter((im): im is (typeof content.gallery)[number] => !!im);
  const featured = [
    'photo-gallery-2026-Classrooms-Classrooms-9.jpg',
    'photo-gallery-2026-annual-day-1.jpg',
    'photo-gallery-2026-Lab-lab-1.jpg',
    'photo-gallery-2026-Library-library-3.jpg',
    'images-image-scrol5.jpg',
  ]
    .map((file) => content.gallery.find((im) => im.src.endsWith(file)))
    .filter((im): im is (typeof content.gallery)[number] => !!im);
  return (
    <main id="main">
      <Hero images={content.hero} />
      <div className="admission-strip">
        <div className="container">
          <span>
            <span className="admission-marker" />
            ADMISSIONS {schoolInfo.admissionYear}
          </span>
          <p>A new beginning. A world of possibilities.</p>
          <Link prefetch={false} href="/admissions/enquiry">
            Start a conversation <span>↗</span>
          </Link>
        </div>
      </div>
      <section className="section journey container" id="journey">
        <Reveal>
          <div className="section-intro">
            <div>
              <span className="eyebrow">YOUR NEXT CHAPTER</span>
              <h2>
                Your Godson journey
                <br />
                starts here.
              </h2>
            </div>
            <p>
              Wherever you are in your school journey,
              <br className="desktop-break" /> we’ll help you find your way.
            </p>
          </div>
        </Reveal>
        <div className="journey-grid">
          {pathways.map((p, i) => {
            const Icon = journeyIcons[i];
            return (
              <Link prefetch={false} href={p.href} key={p.href} className="journey-link">
                <Icon strokeWidth={1.3} size={27} />
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
                <span aria-hidden="true">↗</span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="welcome-section section">
        <div className="container welcome-layout">
          <Reveal className="welcome-visual">
            <div className="welcome-main-image">
              <Image
                src="/images/legacy/images-image-facl-school.jpg"
                fill
                sizes="(max-width: 760px) 90vw, 47vw"
                alt="The Godson Public School campus in Surapet, Chennai"
              />
            </div>
            <div className="established">
              <span>ROOTED IN PURPOSE</span>
              <strong>Since 2011</strong>
              <span>Growing with our community</span>
            </div>
            <div className="welcome-inset">
              <Image
                src="/images/legacy/photo-gallery-2026-Classrooms-Classrooms-9.jpg"
                width={280}
                height={300}
                sizes="(max-width: 760px) 38vw, 20vw"
                alt="A teacher helping a young Godson learner"
              />
            </div>
          </Reveal>
          <Reveal className="welcome-copy">
            <span className="eyebrow">A WARM WELCOME TO GODSON</span>
            <h2>
              A foundation
              <br />
              for lifelong
              <br />
              <span className="blue-text">learning.</span>
            </h2>
            <p className="lead">
              Great futures begin with a school that sees the possibility in every child.
            </p>
            <p>
              Since the academic year 2011–2012, Godson Public School has served families in and
              around Surapet, Chennai. We bring together academic learning, character formation and
              opportunities to discover the world beyond the classroom.
            </p>
            <p>
              With a caring community, hands-on learning and space for creativity, we help children
              grow academically, socially, physically and emotionally.
            </p>
            <Link prefetch={false} className="text-link" href="/about/history">
              Discover our story
            </Link>
          </Reveal>
        </div>
      </section>
      <section className="vision-section">
        <div className="container vision-layout">
          <div>
            <span className="eyebrow">THE PURPOSE THAT GUIDES US</span>
            <h2>
              “Shaping the world
              <br />
              by the power
              <br />
              of <em>Truth.</em>”
            </h2>
          </div>
          <div className="vision-copy">
            <span className="small-rule" />
            <p>
              Education that builds knowledge.
              <br />
              Values that shape a lifetime.
            </p>
            <p>
              Our aim is a complete education: one that develops positive relationships,
              self-esteem, discipline, dedication, devotion, discernment and team spirit.
            </p>
            <Link prefetch={false} href="/about/vision-mission" className="text-link">
              Our vision & purpose
            </Link>
          </div>
        </div>
      </section>
      <section className="section container academics-section">
        <Reveal>
          <div className="section-intro">
            <div>
              <span className="eyebrow">THE GODSON ACADEMIC JOURNEY</span>
              <h2>
                A world of possibilities.
                <br />
                At every stage.
              </h2>
            </div>
            <Link prefetch={false} href="/academics" className="text-link">
              Explore academics
            </Link>
          </div>
        </Reveal>
        <AcademicJourney programmes={programmes} />
      </section>
      <section className="campus-section section">
        <div className="container">
          <div className="section-intro">
            <div>
              <span className="eyebrow">MORE THAN A CLASSROOM</span>
              <h2>
                Space to explore.
                <br />
                Freedom to discover.
              </h2>
            </div>
            <p>
              From a new idea in the science lab to a favourite
              <br className="desktop-break" /> book in the library. Learning is everywhere.
            </p>
          </div>
          <CampusExperience facilities={facilities.slice(0, 5)} />
          <ImageRail images={campusRail} title="Around our campus" />
        </div>
      </section>
      <MovingType />
      <section className="section container community-section">
        <div className="community-intro">
          <span className="eyebrow">WHAT MAKES US GODSON</span>
          <h2>
            Growing minds.
            <br />
            Grounded in values.
          </h2>
          <p className="lead">An education that cares about who your child becomes.</p>
        </div>
        <div className="community-values">
          <article>
            <BookOpen strokeWidth={1.2} />
            <h3>Learning with purpose</h3>
            <p>
              A CBSE curriculum supported by science, technology, reading and practical discovery.
            </p>
          </article>
          <article>
            <HeartHandshake strokeWidth={1.2} />
            <h3>Character at the centre</h3>
            <p>
              Responsibility, self-discipline, mutual respect and integrity are part of everyday
              school life.
            </p>
          </article>
          <article>
            <Palette strokeWidth={1.2} />
            <h3>Room to be yourself</h3>
            <p>
              Creative clubs, school competitions, sport and cultural celebrations help children
              find their voice.
            </p>
          </article>
        </div>
      </section>
      <section className="moments-section section">
        <div className="container">
          <div className="section-intro">
            <div>
              <span className="eyebrow light">THE EVERYDAY. THE EXTRAORDINARY.</span>
              <h2>Life at Godson.</h2>
            </div>
            <Link prefetch={false} href="/gallery" className="text-link light-link">
              Explore the full gallery
            </Link>
          </div>
          <div className="moments-grid">
            {featured.map((im, i) => (
              <Link
                prefetch={false}
                href={'/gallery?photo=' + encodeURIComponent(im.src)}
                key={im.src}
                className={'moment moment-' + i}
              >
                <Image src={im.src} alt={im.alt} fill sizes="(max-width: 760px) 85vw, 40vw" />
                <div>
                  <span>{im.album}</span>
                  <strong>
                    {
                      [
                        'Little discoveries. Big smiles.',
                        'Together, we shine.',
                        'Learning by doing.',
                        'A story on every shelf.',
                        'Play. Participate. Belong.',
                      ][i]
                    }
                  </strong>
                </div>
              </Link>
            ))}
          </div>
          <div className="video-row">
            <div>
              <span className="eyebrow light">GODSON IN MOTION</span>
              <h3>
                A closer look at
                <br />
                our school community.
              </h3>
              <p>Experience the places and moments that bring our school to life.</p>
              <Link prefetch={false} href="/gallery/videos" className="text-link light-link">
                Visit the video gallery
              </Link>
            </div>
            <VideoCard
              id="wlHxsXB34Kk"
              title="A glimpse of Godson"
              poster="/images/legacy/images-image-slider-02.jpg"
            />
          </div>
        </div>
      </section>
      <section className="section container leadership-section">
        <div className="leadership-heading">
          <span className="eyebrow">A SHARED VISION</span>
          <h2>
            Led with purpose.
            <br />
            Built on care.
          </h2>
          <p>
            Meet the people committed to a welcoming, thoughtful learning environment for every
            child.
          </p>
          <Link prefetch={false} href="/about/management" className="text-link">
            Meet our leadership
          </Link>
        </div>
        <Link prefetch={false} href="/about/correspondent" className="leader">
          <div>
            <Image
              src="/images/legacy/images-image-pri.jpg"
              width={430}
              height={280}
              alt="Dr. Paul Renganathan, correspondent, as pictured on the original school website"
            />
          </div>
          <span>FOUNDER & CORRESPONDENT</span>
          <h3>Dr. Paul Renganathan</h3>
          <p>“We aim to enable all children to reach their full potential.”</p>
        </Link>
        <Link prefetch={false} href="/about/principal" className="leader">
          <div>
            <Image
              src="/images/legacy/images-image-principal.jpg"
              width={430}
              height={280}
              alt="Mrs. Archana Praveen, principal"
            />
          </div>
          <span>PRINCIPAL</span>
          <h3>Mrs. Archana Praveen</h3>
          <p>“Each child is unique, precious and can be the light of the world.”</p>
        </Link>
      </section>
      <section className="facts-section">
        <div className="container facts-grid">
          <div>
            <strong>2011</strong>
            <span>Our story began</span>
          </div>
          <div>
            <strong>4,000+</strong>
            <span>Books to discover</span>
          </div>
          <div>
            <strong>CBSE</strong>
            <span>Affiliation no. 1930368</span>
          </div>
          <div>
            <strong>KG–XII</strong>
            <span>A complete school journey</span>
          </div>
        </div>
        <p className="facts-source">
          School information and published facilities.{' '}
          <Link prefetch={false} href="/mandatory-public-disclosure">
            Explore official records
          </Link>
        </p>
      </section>
      <section className="section container parent-section">
        <div>
          <span className="eyebrow">FOR OUR GODSON FAMILIES</span>
          <h2>
            A little information.
            <br />A smoother school day.
          </h2>
          <p>Everything you need to stay connected with your child’s school life.</p>
          <Link prefetch={false} href="/parents" className="text-link">
            All parent resources
          </Link>
        </div>
        <div className="parent-list">
          {[
            ['School timings', '/academics/school-timings'],
            ['Uniform guidelines', '/parents/uniform'],
            ['Instructions for parents', '/parents/instructions'],
            ['Examinations & promotion', '/parents/examinations'],
            ['Mandatory public disclosure', '/mandatory-public-disclosure'],
          ].map(([title, href]) => (
            <Link prefetch={false} href={href} key={href}>
              {title}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="admission-feature">
        <Image
          src="/images/legacy/images-image-slider-04.jpg"
          fill
          sizes="100vw"
          alt="Godson students discovering the world together"
        />
        <div className="container">
          <span className="eyebrow light">YOUR CHILD’S NEXT CHAPTER</span>
          <h2>
            A brighter future
            <br />
            begins here.
          </h2>
          <p>Discover a school where learning and belonging go hand in hand.</p>
          <div>
            <Link prefetch={false} href="/admissions/enquiry" className="button button-gold">
              Admission enquiry
            </Link>
            <Link
              prefetch={false}
              href="/admissions/prospectus"
              className="button button-white-outline"
            >
              Explore our prospectus
            </Link>
          </div>
        </div>
      </section>
      <section className="section container home-contact">
        <div>
          <span className="eyebrow">WE’D LOVE TO MEET YOU</span>
          <h2>
            Find your way
            <br />
            to Godson.
          </h2>
          <p>
            <MapPin size={19} />
            <span>
              No. 6, Surapet Main Road, Thirumal Nagar,
              <br />
              Chennai – 600099, Tamil Nadu.
            </span>
          </p>
          <a href={schoolInfo.phoneHref}>
            <Phone size={18} />
            {schoolInfo.phone}
          </a>
          <a href={'mailto:' + schoolInfo.email}>
            <Mail size={18} />
            {schoolInfo.email}
          </a>
          <Link prefetch={false} href="/contact" className="text-link">
            Contact & campus visits
          </Link>
        </div>
        <a className="map-preview" href={schoolInfo.directions} target="_blank" rel="noreferrer">
          <div className="map-roads" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="map-location">
            <MapPin size={39} strokeWidth={1.4} />
            <strong>Godson Public School</strong>
            <span>Surapet, Chennai</span>
          </div>
          <span className="map-directions">Open in Google Maps ↗</span>
        </a>
      </section>
      <section className="home-archive section">
        <div className="container">
          <div className="section-intro">
            <div>
              <span className="eyebrow">OUR SCHOOL, THROUGH THE YEARS</span>
              <h2>
                Every picture.
                <br />
                Part of our story.
              </h2>
            </div>
            <p>
              School celebrations, campus discoveries and notices
              <br className="desktop-break" /> from across the years.
            </p>
          </div>
          <ImageRail images={homeArchive} title="School memories & notices" />
          <Link prefetch={false} href="/gallery" className="text-link archive-link">
            Browse every school photograph
          </Link>
        </div>
      </section>
    </main>
  );
}
