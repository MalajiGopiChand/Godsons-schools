import { CmsElement } from '@/components/cms/managed';
import { CmsImage as Image } from '@/components/cms/managed';
import { CmsLink as Link } from '@/components/cms/managed';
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
import { getPublishedContent, getVisibleContent } from '@/lib/cms/public';
import { publicSchool } from '@/lib/cms/content';

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedContent();
  const meta = cms.metadata['/'];
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: '/' },
  };
}
const journeyIcons = [GraduationCap, HeartHandshake, Palette, FlaskConical, BookOpen, MapPin];
export default async function Home() {
  const cms = await getVisibleContent();
  const { facilities, pathways, programmes, schoolInfo } = cms.collections;
  const content = publicSchool(cms);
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
    <CmsElement as="main" cmsScope="home" id="main">
      <Hero images={cms.collections.slides.map((s) => s.image)} stories={cms.collections.slides} />
      <CmsElement as="div" cmsScope="home" className="admission-strip">
        <CmsElement as="div" cmsScope="home" className="container">
          <CmsElement as="span" cmsScope="home">
            <CmsElement as="span" cmsScope="home" className="admission-marker" />
            ADMISSIONS {schoolInfo.admissionYear}
          </CmsElement>
          <CmsElement as="p" cmsScope="home">
            A new beginning. A world of possibilities.
          </CmsElement>
          <Link cmsScope="home" prefetch={false} href="/admissions/enquiry">
            Start a conversation{' '}
            <CmsElement as="span" cmsScope="home">
              ↗
            </CmsElement>
          </Link>
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="section journey container" id="journey">
        <Reveal>
          <CmsElement as="div" cmsScope="home" className="section-intro">
            <CmsElement as="div" cmsScope="home">
              <CmsElement as="span" cmsScope="home" className="eyebrow">
                YOUR NEXT CHAPTER
              </CmsElement>
              <CmsElement as="h2" cmsScope="home">
                Your Godson journey
                <CmsElement as="br" cmsScope="home" />
                starts here.
              </CmsElement>
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              Wherever you are in your school journey,
              <CmsElement as="br" cmsScope="home" className="desktop-break" /> we’ll help you find
              your way.
            </CmsElement>
          </CmsElement>
        </Reveal>
        <CmsElement as="div" cmsScope="home" className="journey-grid">
          {pathways.map((p, i) => {
            const Icon = journeyIcons[i];
            return (
              <Link
                cmsScope="home"
                prefetch={false}
                href={p.href}
                key={p.href}
                className="journey-link"
              >
                <Icon strokeWidth={1.3} size={27} />
                <CmsElement as="div" cmsScope="home">
                  <CmsElement as="h3" cmsScope="home">
                    {p.title}
                  </CmsElement>
                  <CmsElement as="p" cmsScope="home">
                    {p.text}
                  </CmsElement>
                </CmsElement>
                <CmsElement as="span" cmsScope="home" aria-hidden="true">
                  ↗
                </CmsElement>
              </Link>
            );
          })}
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="welcome-section section">
        <CmsElement as="div" cmsScope="home" className="container welcome-layout">
          <Reveal className="welcome-visual">
            <CmsElement as="div" cmsScope="home" className="welcome-main-image">
              <Image
                cmsScope="home"
                src="/images/legacy/images-image-facl-school.jpg"
                fill
                sizes="(max-width: 760px) 90vw, 47vw"
                alt="The Godson Public School campus in Surapet, Chennai"
              />
            </CmsElement>
            <CmsElement as="div" cmsScope="home" className="established">
              <CmsElement as="span" cmsScope="home">
                ROOTED IN PURPOSE
              </CmsElement>
              <CmsElement as="strong" cmsScope="home">
                Since 2011
              </CmsElement>
              <CmsElement as="span" cmsScope="home">
                Growing with our community
              </CmsElement>
            </CmsElement>
            <CmsElement as="div" cmsScope="home" className="welcome-inset">
              <Image
                cmsScope="home"
                src="/images/legacy/photo-gallery-2026-Classrooms-Classrooms-9.jpg"
                width={280}
                height={300}
                sizes="(max-width: 760px) 38vw, 20vw"
                alt="A teacher helping a young Godson learner"
              />
            </CmsElement>
          </Reveal>
          <Reveal className="welcome-copy">
            <CmsElement as="span" cmsScope="home" className="eyebrow">
              A WARM WELCOME TO GODSON
            </CmsElement>
            <CmsElement as="h2" cmsScope="home">
              A foundation
              <CmsElement as="br" cmsScope="home" />
              for lifelong
              <CmsElement as="br" cmsScope="home" />
              <CmsElement as="span" cmsScope="home" className="blue-text">
                learning.
              </CmsElement>
            </CmsElement>
            <CmsElement as="p" cmsScope="home" className="lead">
              Great futures begin with a school that sees the possibility in every child.
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              Since the academic year 2011–2012, Godson Public School has served families in and
              around Surapet, Chennai. We bring together academic learning, character formation and
              opportunities to discover the world beyond the classroom.
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              With a caring community, hands-on learning and space for creativity, we help children
              grow academically, socially, physically and emotionally.
            </CmsElement>
            <Link cmsScope="home" prefetch={false} className="text-link" href="/about/history">
              Discover our story
            </Link>
          </Reveal>
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="vision-section">
        <CmsElement as="div" cmsScope="home" className="container vision-layout">
          <CmsElement as="div" cmsScope="home">
            <CmsElement as="span" cmsScope="home" className="eyebrow">
              THE PURPOSE THAT GUIDES US
            </CmsElement>
            <CmsElement as="h2" cmsScope="home">
              “Shaping the world
              <CmsElement as="br" cmsScope="home" />
              by the power
              <CmsElement as="br" cmsScope="home" />
              of{' '}
              <CmsElement as="em" cmsScope="home">
                Truth.
              </CmsElement>
              ”
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="home" className="vision-copy">
            <CmsElement as="span" cmsScope="home" className="small-rule" />
            <CmsElement as="p" cmsScope="home">
              Education that builds knowledge.
              <CmsElement as="br" cmsScope="home" />
              Values that shape a lifetime.
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              Our aim is a complete education: one that develops positive relationships,
              self-esteem, discipline, dedication, devotion, discernment and team spirit.
            </CmsElement>
            <Link
              cmsScope="home"
              prefetch={false}
              href="/about/vision-mission"
              className="text-link"
            >
              Our vision & purpose
            </Link>
          </CmsElement>
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="section container academics-section">
        <Reveal>
          <CmsElement as="div" cmsScope="home" className="section-intro">
            <CmsElement as="div" cmsScope="home">
              <CmsElement as="span" cmsScope="home" className="eyebrow">
                THE GODSON ACADEMIC JOURNEY
              </CmsElement>
              <CmsElement as="h2" cmsScope="home">
                A world of possibilities.
                <CmsElement as="br" cmsScope="home" />
                At every stage.
              </CmsElement>
            </CmsElement>
            <Link cmsScope="home" prefetch={false} href="/academics" className="text-link">
              Explore academics
            </Link>
          </CmsElement>
        </Reveal>
        <AcademicJourney programmes={programmes} />
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="campus-section section">
        <CmsElement as="div" cmsScope="home" className="container">
          <CmsElement as="div" cmsScope="home" className="section-intro">
            <CmsElement as="div" cmsScope="home">
              <CmsElement as="span" cmsScope="home" className="eyebrow">
                MORE THAN A CLASSROOM
              </CmsElement>
              <CmsElement as="h2" cmsScope="home">
                Space to explore.
                <CmsElement as="br" cmsScope="home" />
                Freedom to discover.
              </CmsElement>
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              From a new idea in the science lab to a favourite
              <CmsElement as="br" cmsScope="home" className="desktop-break" /> book in the library.
              Learning is everywhere.
            </CmsElement>
          </CmsElement>
          <CampusExperience facilities={facilities.slice(0, 5)} />
          <ImageRail images={campusRail} title="Around our campus" />
        </CmsElement>
      </CmsElement>
      <MovingType />
      <CmsElement as="section" cmsScope="home" className="section container community-section">
        <CmsElement as="div" cmsScope="home" className="community-intro">
          <CmsElement as="span" cmsScope="home" className="eyebrow">
            WHAT MAKES US GODSON
          </CmsElement>
          <CmsElement as="h2" cmsScope="home">
            Growing minds.
            <CmsElement as="br" cmsScope="home" />
            Grounded in values.
          </CmsElement>
          <CmsElement as="p" cmsScope="home" className="lead">
            An education that cares about who your child becomes.
          </CmsElement>
        </CmsElement>
        <CmsElement as="div" cmsScope="home" className="community-values">
          <CmsElement as="article" cmsScope="home">
            <BookOpen strokeWidth={1.2} />
            <CmsElement as="h3" cmsScope="home">
              Learning with purpose
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              A CBSE curriculum supported by science, technology, reading and practical discovery.
            </CmsElement>
          </CmsElement>
          <CmsElement as="article" cmsScope="home">
            <HeartHandshake strokeWidth={1.2} />
            <CmsElement as="h3" cmsScope="home">
              Character at the centre
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              Responsibility, self-discipline, mutual respect and integrity are part of everyday
              school life.
            </CmsElement>
          </CmsElement>
          <CmsElement as="article" cmsScope="home">
            <Palette strokeWidth={1.2} />
            <CmsElement as="h3" cmsScope="home">
              Room to be yourself
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              Creative clubs, school competitions, sport and cultural celebrations help children
              find their voice.
            </CmsElement>
          </CmsElement>
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="moments-section section">
        <CmsElement as="div" cmsScope="home" className="container">
          <CmsElement as="div" cmsScope="home" className="section-intro">
            <CmsElement as="div" cmsScope="home">
              <CmsElement as="span" cmsScope="home" className="eyebrow light">
                THE EVERYDAY. THE EXTRAORDINARY.
              </CmsElement>
              <CmsElement as="h2" cmsScope="home">
                Life at Godson.
              </CmsElement>
            </CmsElement>
            <Link cmsScope="home" prefetch={false} href="/gallery" className="text-link light-link">
              Explore the full gallery
            </Link>
          </CmsElement>
          <CmsElement as="div" cmsScope="home" className="moments-grid">
            {featured.map((im, i) => (
              <Link
                cmsScope="home"
                prefetch={false}
                href={'/gallery?photo=' + encodeURIComponent(im.src)}
                key={im.src}
                className={'moment moment-' + i}
              >
                <Image
                  cmsScope="home"
                  src={im.src}
                  alt={im.alt}
                  fill
                  sizes="(max-width: 760px) 85vw, 40vw"
                />
                <CmsElement as="div" cmsScope="home">
                  <CmsElement as="span" cmsScope="home">
                    {im.album}
                  </CmsElement>
                  <CmsElement as="strong" cmsScope="home">
                    {
                      [
                        'Little discoveries. Big smiles.',
                        'Together, we shine.',
                        'Learning by doing.',
                        'A story on every shelf.',
                        'Play. Participate. Belong.',
                      ][i]
                    }
                  </CmsElement>
                </CmsElement>
              </Link>
            ))}
          </CmsElement>
          <CmsElement as="div" cmsScope="home" className="video-row">
            <CmsElement as="div" cmsScope="home">
              <CmsElement as="span" cmsScope="home" className="eyebrow light">
                GODSON IN MOTION
              </CmsElement>
              <CmsElement as="h3" cmsScope="home">
                A closer look at
                <CmsElement as="br" cmsScope="home" />
                our school community.
              </CmsElement>
              <CmsElement as="p" cmsScope="home">
                Experience the places and moments that bring our school to life.
              </CmsElement>
              <Link
                cmsScope="home"
                prefetch={false}
                href="/gallery/videos"
                className="text-link light-link"
              >
                Visit the video gallery
              </Link>
            </CmsElement>
            <VideoCard
              id="wlHxsXB34Kk"
              title="A glimpse of Godson"
              poster="/images/legacy/images-image-slider-02.jpg"
            />
          </CmsElement>
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="section container leadership-section">
        <CmsElement as="div" cmsScope="home" className="leadership-heading">
          <CmsElement as="span" cmsScope="home" className="eyebrow">
            A SHARED VISION
          </CmsElement>
          <CmsElement as="h2" cmsScope="home">
            Led with purpose.
            <CmsElement as="br" cmsScope="home" />
            Built on care.
          </CmsElement>
          <CmsElement as="p" cmsScope="home">
            Meet the people committed to a welcoming, thoughtful learning environment for every
            child.
          </CmsElement>
          <Link cmsScope="home" prefetch={false} href="/about/management" className="text-link">
            Meet our leadership
          </Link>
        </CmsElement>
        <Link cmsScope="home" prefetch={false} href="/about/correspondent" className="leader">
          <CmsElement as="div" cmsScope="home">
            <Image
              cmsScope="home"
              src="/images/legacy/images-image-pri.jpg"
              width={430}
              height={280}
              alt="Dr. Paul Renganathan, correspondent, as pictured on the original school website"
            />
          </CmsElement>
          <CmsElement as="span" cmsScope="home">
            FOUNDER & CORRESPONDENT
          </CmsElement>
          <CmsElement as="h3" cmsScope="home">
            Dr. Paul Renganathan
          </CmsElement>
          <CmsElement as="p" cmsScope="home">
            “We aim to enable all children to reach their full potential.”
          </CmsElement>
        </Link>
        <Link cmsScope="home" prefetch={false} href="/about/principal" className="leader">
          <CmsElement as="div" cmsScope="home">
            <Image
              cmsScope="home"
              src="/images/legacy/images-image-principal.jpg"
              width={430}
              height={280}
              alt="Mrs. Archana Praveen, principal"
            />
          </CmsElement>
          <CmsElement as="span" cmsScope="home">
            PRINCIPAL
          </CmsElement>
          <CmsElement as="h3" cmsScope="home">
            Mrs. Archana Praveen
          </CmsElement>
          <CmsElement as="p" cmsScope="home">
            “Each child is unique, precious and can be the light of the world.”
          </CmsElement>
        </Link>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="facts-section">
        <CmsElement as="div" cmsScope="home" className="container facts-grid">
          <CmsElement as="div" cmsScope="home">
            <CmsElement as="strong" cmsScope="home">
              2011
            </CmsElement>
            <CmsElement as="span" cmsScope="home">
              Our story began
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="home">
            <CmsElement as="strong" cmsScope="home">
              4,000+
            </CmsElement>
            <CmsElement as="span" cmsScope="home">
              Books to discover
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="home">
            <CmsElement as="strong" cmsScope="home">
              CBSE
            </CmsElement>
            <CmsElement as="span" cmsScope="home">
              Affiliation no. 1930368
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="home">
            <CmsElement as="strong" cmsScope="home">
              KG–XII
            </CmsElement>
            <CmsElement as="span" cmsScope="home">
              A complete school journey
            </CmsElement>
          </CmsElement>
        </CmsElement>
        <CmsElement as="p" cmsScope="home" className="facts-source">
          School information and published facilities.{' '}
          <Link cmsScope="home" prefetch={false} href="/mandatory-public-disclosure">
            Explore official records
          </Link>
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="section container parent-section">
        <CmsElement as="div" cmsScope="home">
          <CmsElement as="span" cmsScope="home" className="eyebrow">
            FOR OUR GODSON FAMILIES
          </CmsElement>
          <CmsElement as="h2" cmsScope="home">
            A little information.
            <CmsElement as="br" cmsScope="home" />A smoother school day.
          </CmsElement>
          <CmsElement as="p" cmsScope="home">
            Everything you need to stay connected with your child’s school life.
          </CmsElement>
          <Link cmsScope="home" prefetch={false} href="/parents" className="text-link">
            All parent resources
          </Link>
        </CmsElement>
        <CmsElement as="div" cmsScope="home" className="parent-list">
          {[
            ['School timings', '/academics/school-timings'],
            ['Uniform guidelines', '/parents/uniform'],
            ['Instructions for parents', '/parents/instructions'],
            ['Examinations & promotion', '/parents/examinations'],
            ['Mandatory public disclosure', '/mandatory-public-disclosure'],
          ].map(([title, href]) => (
            <Link cmsScope="home" prefetch={false} href={href} key={href}>
              {title}
              <CmsElement as="span" cmsScope="home" aria-hidden="true">
                ↗
              </CmsElement>
            </Link>
          ))}
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="admission-feature">
        <Image
          cmsScope="home"
          src="/images/legacy/images-image-slider-04.jpg"
          fill
          sizes="100vw"
          alt="Godson students discovering the world together"
        />
        <CmsElement as="div" cmsScope="home" className="container">
          <CmsElement as="span" cmsScope="home" className="eyebrow light">
            YOUR CHILD’S NEXT CHAPTER
          </CmsElement>
          <CmsElement as="h2" cmsScope="home">
            A brighter future
            <CmsElement as="br" cmsScope="home" />
            begins here.
          </CmsElement>
          <CmsElement as="p" cmsScope="home">
            Discover a school where learning and belonging go hand in hand.
          </CmsElement>
          <CmsElement as="div" cmsScope="home">
            <Link
              cmsScope="home"
              prefetch={false}
              href="/admissions/enquiry"
              className="button button-gold"
            >
              Admission enquiry
            </Link>
            <Link
              cmsScope="home"
              prefetch={false}
              href="/admissions/prospectus"
              className="button button-white-outline"
            >
              Explore our prospectus
            </Link>
          </CmsElement>
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="section container home-contact">
        <CmsElement as="div" cmsScope="home">
          <CmsElement as="span" cmsScope="home" className="eyebrow">
            WE’D LOVE TO MEET YOU
          </CmsElement>
          <CmsElement as="h2" cmsScope="home">
            Find your way
            <CmsElement as="br" cmsScope="home" />
            to Godson.
          </CmsElement>
          <CmsElement as="p" cmsScope="home">
            <MapPin size={19} />
            <CmsElement as="span" cmsScope="home">
              No. 6, Surapet Main Road, Thirumal Nagar,
              <CmsElement as="br" cmsScope="home" />
              Chennai – 600099, Tamil Nadu.
            </CmsElement>
          </CmsElement>
          <CmsElement as="a" cmsScope="home" href={schoolInfo.phoneHref}>
            <Phone size={18} />
            {schoolInfo.phone}
          </CmsElement>
          <CmsElement as="a" cmsScope="home" href={'mailto:' + schoolInfo.email}>
            <Mail size={18} />
            {schoolInfo.email}
          </CmsElement>
          <Link cmsScope="home" prefetch={false} href="/contact" className="text-link">
            Contact & campus visits
          </Link>
        </CmsElement>
        <CmsElement
          as="a"
          cmsScope="home"
          className="map-preview"
          href={schoolInfo.directions}
          target="_blank"
          rel="noreferrer"
        >
          <CmsElement as="div" cmsScope="home" className="map-roads" aria-hidden="true">
            <CmsElement as="i" cmsScope="home" />
            <CmsElement as="i" cmsScope="home" />
            <CmsElement as="i" cmsScope="home" />
            <CmsElement as="i" cmsScope="home" />
          </CmsElement>
          <CmsElement as="div" cmsScope="home" className="map-location">
            <MapPin size={39} strokeWidth={1.4} />
            <CmsElement as="strong" cmsScope="home">
              Godson Public School
            </CmsElement>
            <CmsElement as="span" cmsScope="home">
              Surapet, Chennai
            </CmsElement>
          </CmsElement>
          <CmsElement as="span" cmsScope="home" className="map-directions">
            Open in Google Maps ↗
          </CmsElement>
        </CmsElement>
      </CmsElement>
      <CmsElement as="section" cmsScope="home" className="home-archive section">
        <CmsElement as="div" cmsScope="home" className="container">
          <CmsElement as="div" cmsScope="home" className="section-intro">
            <CmsElement as="div" cmsScope="home">
              <CmsElement as="span" cmsScope="home" className="eyebrow">
                OUR SCHOOL, THROUGH THE YEARS
              </CmsElement>
              <CmsElement as="h2" cmsScope="home">
                Every picture.
                <CmsElement as="br" cmsScope="home" />
                Part of our story.
              </CmsElement>
            </CmsElement>
            <CmsElement as="p" cmsScope="home">
              School celebrations, campus discoveries and notices
              <CmsElement as="br" cmsScope="home" className="desktop-break" /> from across the
              years.
            </CmsElement>
          </CmsElement>
          <ImageRail images={homeArchive} title="School memories & notices" />
          <Link cmsScope="home" prefetch={false} href="/gallery" className="text-link archive-link">
            Browse every school photograph
          </Link>
        </CmsElement>
      </CmsElement>
    </CmsElement>
  );
}
