'use client';
import { CmsElement, useCms } from '@/components/cms/managed';

import { CmsImage as Image } from '@/components/cms/managed';
import { CmsLink as Link } from '@/components/cms/managed';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

const defaultStories = [
  {
    label: 'WELCOME TO GODSON PUBLIC SCHOOL',
    line: 'Empowering minds.',
    accent: 'Inspiring futures.',
    text: 'A world of learning. A foundation of values. A place where your child can become everything they are meant to be.',
  },
  {
    label: 'CONFIDENCE THROUGH CREATIVITY',
    line: 'Little moments.',
    accent: 'Extraordinary growth.',
    text: 'Every performance, every new experience, every opportunity to express a little more of who we are.',
  },
  {
    label: 'LIFE BEYOND THE CLASSROOM',
    line: 'Discover a talent.',
    accent: 'Find your own rhythm.',
    text: 'Creativity and cultural celebrations bring our school community together.',
  },
  {
    label: 'EXPLORING TOGETHER',
    line: 'A bigger world.',
    accent: 'A brighter perspective.',
    text: 'Learning grows through shared experiences, discovery and a curiosity for the world around us.',
  },
  {
    label: 'CELEBRATING OUR COMMUNITY',
    line: 'Every effort matters.',
    accent: 'Every child belongs.',
    text: 'A caring school community that celebrates participation and encourages children to grow.',
  },
  {
    label: 'CHARACTER. KNOWLEDGE. POSSIBILITY.',
    line: 'Building character.',
    accent: 'Shaping tomorrow.',
    text: 'Academic learning and personal development come together in the everyday life of our school.',
  },
  {
    label: 'A JOYFUL START TO LEARNING',
    line: 'A curious mind.',
    accent: 'A beautiful beginning.',
    text: 'With care, guidance and hands-on discovery, the first steps become a lifelong love of learning.',
  },
];
const originalHeroImages: string[] = [
  '/images/legacy/images-image-slider-01.jpg',
  '/images/legacy/images-image-slider-02.jpg',
  '/images/legacy/images-image-dance-1.jpg',
  '/images/legacy/images-image-slider-04.jpg',
  '/images/legacy/images-image-slider-05.jpg',
  '/images/legacy/images-image-slider-06.jpg',
  '/images/legacy/images-image-slider-07.jpg',
];
function variant(src: string, width: number, format: string) {
  if (!originalHeroImages.includes(src)) return src;
  return (
    '/images/hero/' +
    src
      .split('/')
      .at(-1)!
      .replace(/\.[^.]+$/, '') +
    '-' +
    width +
    '.' +
    format
  );
}
export function Hero({
  images: initialImages,
  stories: initialStories = defaultStories,
}: {
  images: string[];
  stories?: { label: string; line: string; accent: string; text: string }[];
}) {
  const configured = useCms().data.collections.slides;
  const images = configured.length ? configured.map((s) => s.image) : initialImages;
  const stories = configured.length ? configured : initialStories;
  const [slider, setSlider] = useState({ current: 0, loaded: [0] }),
    [paused, setPaused] = useState<boolean | null>(null),
    [inView, setInView] = useState(true);
  const current = slider.current % images.length;
  const reduced = useReducedMotion();
  const isPaused = paused ?? Boolean(reduced);
  const region = useRef<HTMLElement>(null);
  const touch = useRef<number | null>(null);
  const show = useCallback(
    (current: number) =>
      setSlider((previous) => ({
        current,
        loaded: previous.loaded.includes(current) ? previous.loaded : [...previous.loaded, current],
      })),
    [],
  );
  const move = useCallback(
    (n: number) =>
      setSlider((previous) => {
        const current = (previous.current + n + images.length) % images.length;
        return {
          current,
          loaded: previous.loaded.includes(current)
            ? previous.loaded
            : [...previous.loaded, current],
        };
      }),
    [images.length],
  );
  useEffect(() => {
    if (isPaused || !inView) return;
    const timer = setInterval(() => {
      if (!document.hidden) move(1);
    }, 8000);
    return () => clearInterval(timer);
  }, [isPaused, inView, move, current]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    });
    if (region.current) observer.observe(region.current);
    return () => observer.disconnect();
  }, []);
  const story = stories[current % stories.length];
  return (
    <CmsElement
      as="section"
      cmsScope="home_slides"
      className="hero"
      ref={region}
      aria-roledescription="carousel"
      aria-label="Discover Godson Public School"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          move(1);
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          move(-1);
        }
      }}
      onTouchStart={(e) => {
        touch.current = e.changedTouches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const delta = touch.current - e.changedTouches[0].clientX;
        if (Math.abs(delta) > 60) move(delta > 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <CmsElement as="div" cmsScope="home_slides" className="hero-images">
        {images.map((src, i) => (
          <CmsElement
            as="div"
            cmsScope="home_slides"
            key={src}
            className={'hero-image ' + (i === current ? 'is-active' : '')}
            aria-hidden={i !== current}
          >
            {slider.loaded.includes(i) ? (
              <CmsElement as="picture" cmsScope="home_slides">
                <CmsElement
                  as="source"
                  cmsScope="home_slides"
                  type={originalHeroImages.includes(src) ? 'image/avif' : undefined}
                  media="(max-width: 760px)"
                  srcSet={variant(src, 750, 'avif')}
                />
                <CmsElement
                  as="source"
                  cmsScope="home_slides"
                  type="image/avif"
                  srcSet={variant(src, 1600, 'avif')}
                />
                <CmsElement
                  as="source"
                  cmsScope="home_slides"
                  type={originalHeroImages.includes(src) ? 'image/webp' : undefined}
                  media="(max-width: 760px)"
                  srcSet={variant(src, 750, 'webp')}
                />
                <Image
                  cmsScope="home_slides"
                  src={variant(src, 1600, 'webp')}
                  alt={
                    [
                      'Annual school celebration',
                      'Students performing on stage',
                      'Children taking part in a cultural performance',
                      'Godson students on an educational visit',
                      'Celebrating student achievement',
                      'The Godson annual day',
                      'A teacher guiding a child through an activity',
                    ][i] || 'Life at Godson Public School'
                  }
                  fill
                  unoptimized
                  loading="eager"
                  fetchPriority={i === 0 ? 'high' : 'low'}
                />
              </CmsElement>
            ) : null}
          </CmsElement>
        ))}
      </CmsElement>
      <CmsElement as="div" cmsScope="home_slides" className="hero-shade" />
      <CmsElement as="div" cmsScope="home_slides" className="container hero-content">
        <CmsElement as="div" cmsScope="home_slides" className="hero-copy" key={current}>
          <CmsElement as="p" cmsScope="home_slides" className="eyebrow hero-label">
            <CmsElement as="span" cmsScope="home_slides" />
            {story.label}
          </CmsElement>
          <CmsElement as="h1" cmsScope="home_slides">
            {story.line}
            <CmsElement as="br" cmsScope="home_slides" />
            <CmsElement as="em" cmsScope="home_slides">
              {story.accent}
            </CmsElement>
          </CmsElement>
          <CmsElement as="p" cmsScope="home_slides" className="hero-description">
            {story.text}
          </CmsElement>
          <CmsElement as="div" cmsScope="home_slides" className="hero-actions">
            <Link
              cmsScope="home_slides"
              prefetch={false}
              href="/admissions"
              className="button button-gold"
            >
              Discover your Godson journey
            </Link>
            <Link cmsScope="home_slides" prefetch={false} href="/about" className="hero-secondary">
              Get to know our school
            </Link>
          </CmsElement>
        </CmsElement>
        <CmsElement as="div" cmsScope="home_slides" className="hero-bottom">
          <CmsElement as="div" cmsScope="home_slides" className="hero-controls">
            <CmsElement
              as="button"
              cmsScope="home_slides"
              className="hero-arrow"
              aria-label="Previous school story"
              onClick={() => move(-1)}
            >
              <ChevronLeft size={21} />
            </CmsElement>
            <CmsElement
              as="span"
              cmsScope="home_slides"
              className="slide-count"
              aria-live={paused ? 'polite' : 'off'}
            >
              {String(current + 1).padStart(2, '0')}
              <CmsElement as="span" cmsScope="home_slides">
                {' '}
                / {String(images.length).padStart(2, '0')}
              </CmsElement>
            </CmsElement>
            <CmsElement
              as="button"
              cmsScope="home_slides"
              className="hero-arrow"
              aria-label="Next school story"
              onClick={() => move(1)}
            >
              <ChevronRight size={21} />
            </CmsElement>
            <CmsElement as="div" cmsScope="home_slides" className="slide-dots">
              {images.map((_, i) => (
                <CmsElement
                  as="button"
                  cmsScope="home_slides"
                  key={i}
                  aria-label={'Show school story ' + (i + 1)}
                  aria-current={current === i ? 'true' : undefined}
                  className={i === current ? 'active' : ''}
                  onClick={() => show(i)}
                />
              ))}
            </CmsElement>
            <CmsElement
              as="button"
              cmsScope="home_slides"
              className="hero-arrow pause"
              aria-label={isPaused ? 'Play school stories' : 'Pause school stories'}
              aria-pressed={isPaused}
              onClick={() => setPaused(!isPaused)}
            >
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
            </CmsElement>
          </CmsElement>
          <CmsElement as="p" cmsScope="home_slides">
            A place to learn.
            <CmsElement as="br" cmsScope="home_slides" />
            <CmsElement as="span" cmsScope="home_slides">
              A place to belong.
            </CmsElement>
          </CmsElement>
          <CmsElement
            as="a"
            cmsScope="home_slides"
            href="#journey"
            className="scroll-hint"
            aria-label="Scroll to explore the school"
          >
            SCROLL TO EXPLORE
            <CmsElement as="span" cmsScope="home_slides">
              ↓
            </CmsElement>
          </CmsElement>
        </CmsElement>
      </CmsElement>
    </CmsElement>
  );
}
