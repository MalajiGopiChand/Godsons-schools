'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

const stories = [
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
function variant(src: string, width: number, format: string) {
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
export function Hero({ images }: { images: string[] }) {
  const [slider, setSlider] = useState({ current: 0, loaded: [0] }),
    [paused, setPaused] = useState<boolean | null>(null),
    [inView, setInView] = useState(true);
  const current = slider.current;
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
    <section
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
      <div className="hero-images">
        {images.map((src, i) => (
          <div
            key={src}
            className={'hero-image ' + (i === current ? 'is-active' : '')}
            aria-hidden={i !== current}
          >
            {slider.loaded.includes(i) ? (
              <picture>
                <source
                  type="image/avif"
                  media="(max-width: 760px)"
                  srcSet={variant(src, 750, 'avif')}
                />
                <source type="image/avif" srcSet={variant(src, 1600, 'avif')} />
                <source
                  type="image/webp"
                  media="(max-width: 760px)"
                  srcSet={variant(src, 750, 'webp')}
                />
                <Image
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
              </picture>
            ) : null}
          </div>
        ))}
      </div>
      <div className="hero-shade" />
      <div className="container hero-content">
        <div className="hero-copy" key={current}>
          <p className="eyebrow hero-label">
            <span />
            {story.label}
          </p>
          <h1>
            {story.line}
            <br />
            <em>{story.accent}</em>
          </h1>
          <p className="hero-description">{story.text}</p>
          <div className="hero-actions">
            <Link prefetch={false} href="/admissions" className="button button-gold">
              Discover your Godson journey
            </Link>
            <Link prefetch={false} href="/about" className="hero-secondary">
              Get to know our school
            </Link>
          </div>
        </div>
        <div className="hero-bottom">
          <div className="hero-controls">
            <button
              className="hero-arrow"
              aria-label="Previous school story"
              onClick={() => move(-1)}
            >
              <ChevronLeft size={21} />
            </button>
            <span className="slide-count" aria-live={paused ? 'polite' : 'off'}>
              {String(current + 1).padStart(2, '0')}
              <span> / {String(images.length).padStart(2, '0')}</span>
            </span>
            <button className="hero-arrow" aria-label="Next school story" onClick={() => move(1)}>
              <ChevronRight size={21} />
            </button>
            <div className="slide-dots">
              {images.map((_, i) => (
                <button
                  key={i}
                  aria-label={'Show school story ' + (i + 1)}
                  aria-current={current === i ? 'true' : undefined}
                  className={i === current ? 'active' : ''}
                  onClick={() => show(i)}
                />
              ))}
            </div>
            <button
              className="hero-arrow pause"
              aria-label={isPaused ? 'Play school stories' : 'Pause school stories'}
              aria-pressed={isPaused}
              onClick={() => setPaused(!isPaused)}
            >
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          </div>
          <p>
            A place to learn.
            <br />
            <span>A place to belong.</span>
          </p>
          <a href="#journey" className="scroll-hint" aria-label="Scroll to explore the school">
            SCROLL TO EXPLORE<span>↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
