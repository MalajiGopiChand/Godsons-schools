'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ComponentType, type RefObject } from 'react';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Play,
  Search,
  GraduationCap,
} from 'lucide-react';

type Programme = { slug: string; title: string; range: string; description: string; image: string };
type Facility = { slug: string; title: string; name: string; description: string; image: string };
export type GalleryImage = {
  src: string;
  alt: string;
  album: string;
  width: number;
  height: number;
};

export function Reveal({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={'reveal ' + className}>{children}</div>;
}
export function AcademicJourney({ programmes }: { programmes: Programme[] }) {
  const [active, setActive] = useState(0);
  const p = programmes[active];
  const tabs = useRef<HTMLDivElement>(null);
  function change(index: number) {
    const next = (index + programmes.length) % programmes.length;
    setActive(next);
    requestAnimationFrame(() =>
      tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus(),
    );
  }
  return (
    <div className="academic-experience">
      <div
        className="academic-tabs"
        role="tablist"
        aria-label="Stages of learning"
        ref={tabs}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            change(active + 1);
          }
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            change(active - 1);
          }
          if (e.key === 'Home') {
            e.preventDefault();
            change(0);
          }
          if (e.key === 'End') {
            e.preventDefault();
            change(programmes.length - 1);
          }
        }}
      >
        {programmes.map((item, i) => (
          <button
            key={item.slug}
            role="tab"
            id={'tab-' + item.slug}
            aria-controls={'programme-' + item.slug}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {item.title}
            <span>{item.range}</span>
          </button>
        ))}
      </div>
      <div
        className="academic-panel"
        role="tabpanel"
        id={'programme-' + p.slug}
        aria-labelledby={'tab-' + p.slug}
        tabIndex={0}
      >
        <div className="academic-photo">
          <Image
            key={p.image}
            src={p.image}
            alt={p.title + ' at Godson Public School'}
            fill
            sizes="(max-width: 760px) 100vw, 55vw"
          />
        </div>
        <div className="academic-copy">
          <GraduationCap size={36} strokeWidth={1} />
          <p className="eyebrow">{p.range}</p>
          <h3>
            {p.title === 'Kindergarten'
              ? 'Small steps. Endless possibilities.'
              : p.title === 'Senior secondary'
                ? 'The next chapter is yours.'
                : 'Growing minds. Expanding horizons.'}
          </h3>
          <p>{p.description}</p>
          <Link prefetch={false} href={'/academics/' + p.slug} className="text-link">
            Explore {p.title.toLowerCase()}
          </Link>
        </div>
      </div>
    </div>
  );
}
export function CampusExperience({ facilities }: { facilities: Facility[] }) {
  const [active, setActive] = useState(0);
  const nodes = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            const index = Number((e.target as HTMLElement).dataset.index);
            setActive(index);
          }
      },
      { rootMargin: '-25% 0px -40% 0px', threshold: 0 },
    );
    nodes.current.forEach((n) => {
      if (n) observer.observe(n);
    });
    return () => observer.disconnect();
  }, []);
  return (
    <div className="campus-experience">
      <div className="campus-sticky">
        <div className="campus-photos">
          {facilities.map((f, i) => (
            <Image
              key={f.slug}
              src={f.image}
              alt={f.name + ' at Godson'}
              fill
              sizes="(max-width: 760px) 100vw, 55vw"
              className={active === i ? 'active' : ''}
            />
          ))}
        </div>
        <div className="campus-caption">
          <span>{facilities[active].name}</span>
          <span>
            {String(active + 1).padStart(2, '0')} / {String(facilities.length).padStart(2, '0')}
          </span>
        </div>
        <div className="campus-progress" aria-hidden="true">
          {facilities.map((f, i) => (
            <span key={f.slug} className={i === active ? 'active' : ''} />
          ))}
        </div>
      </div>
      <div className="campus-stories">
        {facilities.map((f, i) => (
          <article
            key={f.slug}
            data-index={i}
            ref={(el) => {
              nodes.current[i] = el;
            }}
          >
            <div className="campus-mobile-photo">
              <Image src={f.image} width={640} height={420} alt={f.name + ' at Godson'} />
            </div>
            <span className="eyebrow">{f.name}</span>
            <h3>{f.title}</h3>
            <p>{f.description}</p>
            <Link prefetch={false} href={'/facilities/' + f.slug} className="text-link">
              Discover {f.name.toLowerCase()}
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
export function ImageRail({
  images,
  title = 'Campus snapshots',
}: {
  images: GalleryImage[];
  title?: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = rail.current;
    if (!el || paused || reduced) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(el);
    const timer = setInterval(() => {
      if (!visible || document.hidden) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
        el.scrollTo({ left: 0, behavior: 'smooth' });
      else el.scrollBy({ left: 330, behavior: 'smooth' });
    }, 4500);
    return () => {
      clearInterval(timer);
      observer.disconnect();
    };
  }, [paused, reduced]);
  return (
    <div className="rail-wrap">
      <div className="rail-heading">
        <span className="eyebrow">{title}</span>
        <div className="rail-controls">
          <button
            aria-label="Scroll campus photos left"
            className="icon-button"
            onClick={() => {
              setPaused(true);
              rail.current?.scrollBy({ left: -340, behavior: 'smooth' });
            }}
          >
            <ChevronLeft />
          </button>
          <button className="rail-pause" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Auto-scroll' : 'Pause auto-scroll'}
          </button>
          <button
            aria-label="Scroll campus photos right"
            className="icon-button"
            onClick={() => {
              setPaused(true);
              rail.current?.scrollBy({ left: 340, behavior: 'smooth' });
            }}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div
        className="image-rail"
        ref={rail}
        onPointerEnter={() => setPaused(true)}
        onFocusCapture={() => setPaused(true)}
      >
        {images.map((im, i) => (
          <Link
            prefetch={false}
            href={'/gallery?photo=' + encodeURIComponent(im.src)}
            className="rail-item"
            key={im.src + i}
          >
            <div>
              <Image src={im.src} alt={im.alt} fill sizes="(max-width: 760px) 75vw, 310px" />
            </div>
            <span>{im.album}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
export function MovingType() {
  const ref = useRef<HTMLDivElement>(null);
  const [MotionText, setMotionText] = useState<ComponentType<{
    containerRef: RefObject<HTMLDivElement | null>;
  }> | null>(null);
  useEffect(() => {
    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          void import('./motion-type').then((module) => {
            if (active) setMotionText(() => module.default);
          });
        }
      },
      { rootMargin: '300px' },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);
  return (
    <div ref={ref} className="moving-type" aria-hidden="true">
      {MotionText ? <MotionText containerRef={ref} /> : <div>LEARN. GROW. INSPIRE. ACHIEVE.</div>}
    </div>
  );
}

export function Gallery({
  images,
  initialPhoto,
}: {
  images: GalleryImage[];
  initialPhoto?: string;
}) {
  const [query, setQuery] = useState(''),
    [album, setAlbum] = useState('All photographs'),
    [limit, setLimit] = useState(30),
    [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const filters = ['All photographs', ...new Set(images.map((im) => im.album))];
  const filtered = images.filter(
    (im) =>
      (album === 'All photographs' || im.album === album) &&
      (im.alt + ' ' + im.album).toLowerCase().includes(query.toLowerCase()),
  );
  const shown = filtered.slice(0, limit);
  const current = filtered[index];
  function open(i: number, el?: HTMLButtonElement) {
    setIndex(i);
    opener.current = el || null;
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
    opener.current?.focus();
  }
  useEffect(() => {
    if (!initialPhoto) return;
    const found = images.findIndex((im) => im.src === initialPhoto);
    if (found >= 0) {
      setTimeout(() => {
        setIndex(found);
        dialog.current?.showModal();
      }, 0);
    }
  }, [initialPhoto, images]);
  return (
    <div className="gallery-experience">
      <div className="gallery-toolbar">
        <label className="search-field">
          <Search size={18} />
          <input
            aria-label="Search school photographs"
            placeholder="Find a moment…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(30);
            }}
          />
        </label>
        <label className="album-select">
          <span className="sr-only">Filter by album</span>
          <select
            value={album}
            onChange={(e) => {
              setAlbum(e.target.value);
              setLimit(30);
            }}
          >
            {filters.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <p role="status">{filtered.length} photographs</p>
      </div>
      <div className="gallery-grid">
        {shown.map((im, i) => (
          <button
            key={im.src}
            className="gallery-tile"
            onClick={(e) => open(i, e.currentTarget)}
            aria-label={'Enlarge ' + im.alt}
          >
            <Image
              src={im.src}
              alt={im.alt}
              fill
              sizes="(max-width: 550px) 50vw, (max-width: 1000px) 33vw, 25vw"
            />
            <span>
              <span>{im.album}</span>
              <Maximize2 size={17} />
            </span>
          </button>
        ))}
      </div>
      {!filtered.length ? (
        <p className="empty-state">
          No photographs match your search. Try another album or a different word.
        </p>
      ) : null}
      {filtered.length > limit ? (
        <div className="load-more">
          <button className="button button-outline" onClick={() => setLimit((n) => n + 30)}>
            Show more photographs
          </button>
          <p>
            Showing {Math.min(limit, filtered.length)} of {filtered.length}
          </p>
        </div>
      ) : null}
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="School photograph viewer"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            setIndex((n) => (n + 1) % filtered.length);
          }
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setIndex((n) => (n - 1 + filtered.length) % filtered.length);
          }
        }}
      >
        <button
          className="lightbox-close icon-button"
          aria-label="Close photograph"
          onClick={close}
        >
          <X />
        </button>
        {current ? (
          <>
            <div className="lightbox-photo">
              <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="95vw"
                quality={90}
                style={{ objectFit: 'contain' }}
              />
            </div>
            <div className="lightbox-bar">
              <button
                className="icon-button"
                aria-label="Previous photograph"
                onClick={() => setIndex((n) => (n - 1 + filtered.length) % filtered.length)}
              >
                <ChevronLeft />
              </button>
              <p>
                {current.album}
                <span>
                  {index + 1} / {filtered.length}
                </span>
              </p>
              <button
                className="icon-button"
                aria-label="Next photograph"
                onClick={() => setIndex((n) => (n + 1) % filtered.length)}
              >
                <ChevronRight />
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
export function VideoCard({ id, title, poster }: { id: string; title: string; poster: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  function close() {
    dialog.current?.close();
    setPlaying(false);
  }
  return (
    <>
      <button
        className="video-card"
        onClick={() => {
          setPlaying(true);
          dialog.current?.showModal();
        }}
      >
        <Image src={poster} fill sizes="(max-width: 760px) 100vw, 50vw" alt={title} />
        <span className="play-badge">
          <Play fill="currentColor" size={22} />
        </span>
        <span className="video-caption">
          <small>GODSON IN MOTION</small>
          <strong>{title}</strong>
          <span>Watch school video</span>
        </span>
      </button>
      <dialog
        className="video-dialog"
        ref={dialog}
        aria-label={title}
        onCancel={() => setPlaying(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <button className="icon-button" aria-label="Close video" onClick={close}>
          <X />
        </button>
        {playing ? (
          <iframe
            title={title}
            src={'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1'}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : null}
        <p>Video hosted on YouTube. Playback is subject to the source video’s availability.</p>
      </dialog>
    </>
  );
}

export function ResourceSearch({
  items,
}: {
  items: { title: string; route: string; text: string }[];
}) {
  const [query, setQuery] = useState('');
  const filtered = items.filter((i) =>
    (i.title + ' ' + i.text).toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="resource-search">
      <label className="search-field large">
        <Search size={23} />
        <input
          aria-label="Search school pages and documents"
          placeholder="Try ‘uniform’, ‘admissions’ or ‘library’"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <p className="result-count" role="status">
        {query
          ? filtered.length + ' results for “' + query + '”'
          : 'Browse school pages and official documents'}
      </p>
      <div className="search-results">
        {filtered.map((item, i) => (
          <Link prefetch={false} key={item.route + i} href={item.route}>
            <span>{item.route.startsWith('/documents') ? 'DOCUMENT' : 'SCHOOL INFORMATION'}</span>
            <h2>{item.title}</h2>
            <p>{item.text.length > 150 ? item.text.slice(0, 150) + '…' : item.text}</p>
          </Link>
        ))}
      </div>
      {!filtered.length ? (
        <div className="empty-state">
          <BookOpen size={32} />
          <h2>Let’s try another search.</h2>
          <p>No results yet. Try a shorter phrase, or contact the school for help.</p>
          <Link prefetch={false} href="/contact" className="text-link">
            Contact the school
          </Link>
        </div>
      ) : null}
    </div>
  );
}
