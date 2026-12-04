'use client';
import { CmsElement, useCms } from '@/components/cms/managed';

import { CmsImage as Image } from '@/components/cms/managed';
import { CmsLink as Link } from '@/components/cms/managed';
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
  return (
    <CmsElement as="div" cmsScope="experiences" className={'reveal ' + className}>
      {children}
    </CmsElement>
  );
}
export function AcademicJourney({ programmes: initial }: { programmes: Programme[] }) {
  const configured = useCms().data.collections.programmes;
  const programmes = configured.length ? configured : initial;
  const [active, setActive] = useState(0);
  const p = programmes[active % programmes.length];
  const tabs = useRef<HTMLDivElement>(null);
  function change(index: number) {
    const next = (index + programmes.length) % programmes.length;
    setActive(next);
    requestAnimationFrame(() =>
      tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus(),
    );
  }
  return (
    <CmsElement as="div" cmsScope="experiences" className="academic-experience">
      <CmsElement
        as="div"
        cmsScope="experiences"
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
          <CmsElement
            as="button"
            cmsScope="experiences"
            key={item.slug}
            role="tab"
            id={'tab-' + item.slug}
            aria-controls={'programme-' + item.slug}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {item.title}
            <CmsElement as="span" cmsScope="experiences">
              {item.range}
            </CmsElement>
          </CmsElement>
        ))}
      </CmsElement>
      <CmsElement
        as="div"
        cmsScope="experiences"
        className="academic-panel"
        role="tabpanel"
        id={'programme-' + p.slug}
        aria-labelledby={'tab-' + p.slug}
        tabIndex={0}
      >
        <CmsElement as="div" cmsScope="experiences" className="academic-photo">
          <Image
            cmsScope="experiences"
            key={p.image}
            src={p.image}
            alt={p.title + ' at Godson Public School'}
            fill
            sizes="(max-width: 760px) 100vw, 55vw"
          />
        </CmsElement>
        <CmsElement as="div" cmsScope="experiences" className="academic-copy">
          <GraduationCap size={36} strokeWidth={1} />
          <CmsElement as="p" cmsScope="experiences" className="eyebrow">
            {p.range}
          </CmsElement>
          <CmsElement as="h3" cmsScope="experiences">
            {p.title === 'Kindergarten'
              ? 'Small steps. Endless possibilities.'
              : p.title === 'Senior secondary'
                ? 'The next chapter is yours.'
                : 'Growing minds. Expanding horizons.'}
          </CmsElement>
          <CmsElement as="p" cmsScope="experiences">
            {p.description}
          </CmsElement>
          <Link
            cmsScope="experiences"
            prefetch={false}
            href={'/academics/' + p.slug}
            className="text-link"
          >
            Explore {p.title.toLowerCase()}
          </Link>
        </CmsElement>
      </CmsElement>
    </CmsElement>
  );
}
export function CampusExperience({ facilities: initial }: { facilities: Facility[] }) {
  const configured = useCms().data.collections.facilities;
  const facilities = initial.map((f) => configured.find((c) => c.slug === f.slug) || f);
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
    <CmsElement as="div" cmsScope="experiences" className="campus-experience">
      <CmsElement as="div" cmsScope="experiences" className="campus-sticky">
        <CmsElement as="div" cmsScope="experiences" className="campus-photos">
          {facilities.map((f, i) => (
            <Image
              cmsScope="experiences"
              key={f.slug}
              src={f.image}
              alt={f.name + ' at Godson'}
              fill
              sizes="(max-width: 760px) 100vw, 55vw"
              className={active === i ? 'active' : ''}
            />
          ))}
        </CmsElement>
        <CmsElement as="div" cmsScope="experiences" className="campus-caption">
          <CmsElement as="span" cmsScope="experiences">
            {facilities[active].name}
          </CmsElement>
          <CmsElement as="span" cmsScope="experiences">
            {String(active + 1).padStart(2, '0')} / {String(facilities.length).padStart(2, '0')}
          </CmsElement>
        </CmsElement>
        <CmsElement as="div" cmsScope="experiences" className="campus-progress" aria-hidden="true">
          {facilities.map((f, i) => (
            <CmsElement
              as="span"
              cmsScope="experiences"
              key={f.slug}
              className={i === active ? 'active' : ''}
            />
          ))}
        </CmsElement>
      </CmsElement>
      <CmsElement as="div" cmsScope="experiences" className="campus-stories">
        {facilities.map((f, i) => (
          <CmsElement
            as="article"
            cmsScope="experiences"
            key={f.slug}
            data-index={i}
            ref={(el) => {
              nodes.current[i] = el;
            }}
          >
            <CmsElement as="div" cmsScope="experiences" className="campus-mobile-photo">
              <Image
                cmsScope="experiences"
                src={f.image}
                width={640}
                height={420}
                alt={f.name + ' at Godson'}
              />
            </CmsElement>
            <CmsElement as="span" cmsScope="experiences" className="eyebrow">
              {f.name}
            </CmsElement>
            <CmsElement as="h3" cmsScope="experiences">
              {f.title}
            </CmsElement>
            <CmsElement as="p" cmsScope="experiences">
              {f.description}
            </CmsElement>
            <Link
              cmsScope="experiences"
              prefetch={false}
              href={'/facilities/' + f.slug}
              className="text-link"
            >
              Discover {f.name.toLowerCase()}
            </Link>
          </CmsElement>
        ))}
      </CmsElement>
    </CmsElement>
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
    <CmsElement as="div" cmsScope="experiences" className="rail-wrap">
      <CmsElement as="div" cmsScope="experiences" className="rail-heading">
        <CmsElement as="span" cmsScope="experiences" className="eyebrow">
          {title}
        </CmsElement>
        <CmsElement as="div" cmsScope="experiences" className="rail-controls">
          <CmsElement
            as="button"
            cmsScope="experiences"
            aria-label="Scroll campus photos left"
            className="icon-button"
            onClick={() => {
              setPaused(true);
              rail.current?.scrollBy({ left: -340, behavior: 'smooth' });
            }}
          >
            <ChevronLeft />
          </CmsElement>
          <CmsElement
            as="button"
            cmsScope="experiences"
            className="rail-pause"
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? 'Auto-scroll' : 'Pause auto-scroll'}
          </CmsElement>
          <CmsElement
            as="button"
            cmsScope="experiences"
            aria-label="Scroll campus photos right"
            className="icon-button"
            onClick={() => {
              setPaused(true);
              rail.current?.scrollBy({ left: 340, behavior: 'smooth' });
            }}
          >
            <ChevronRight />
          </CmsElement>
        </CmsElement>
      </CmsElement>
      <CmsElement
        as="div"
        cmsScope="experiences"
        className="image-rail"
        ref={rail}
        onPointerEnter={() => setPaused(true)}
        onFocusCapture={() => setPaused(true)}
      >
        {images.map((im, i) => (
          <Link
            cmsScope="experiences"
            prefetch={false}
            href={'/gallery?photo=' + encodeURIComponent(im.src)}
            className="rail-item"
            key={im.src + i}
          >
            <CmsElement as="div" cmsScope="experiences">
              <Image
                cmsScope="experiences"
                src={im.src}
                alt={im.alt}
                fill
                sizes="(max-width: 760px) 75vw, 310px"
              />
            </CmsElement>
            <CmsElement as="span" cmsScope="experiences">
              {im.album}
            </CmsElement>
          </Link>
        ))}
      </CmsElement>
    </CmsElement>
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
    <CmsElement
      as="div"
      cmsScope="experiences"
      ref={ref}
      className="moving-type"
      aria-hidden="true"
    >
      {MotionText ? (
        <MotionText containerRef={ref} />
      ) : (
        <CmsElement as="div" cmsScope="experiences">
          LEARN. GROW. INSPIRE. ACHIEVE.
        </CmsElement>
      )}
    </CmsElement>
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
    <CmsElement as="div" cmsScope="experiences" className="gallery-experience">
      <CmsElement as="div" cmsScope="experiences" className="gallery-toolbar">
        <CmsElement as="label" cmsScope="experiences" className="search-field">
          <Search size={18} />
          <CmsElement
            as="input"
            cmsScope="experiences"
            aria-label="Search school photographs"
            placeholder="Find a moment…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(30);
            }}
          />
        </CmsElement>
        <CmsElement as="label" cmsScope="experiences" className="album-select">
          <CmsElement as="span" cmsScope="experiences" className="sr-only">
            Filter by album
          </CmsElement>
          <CmsElement
            as="select"
            cmsScope="experiences"
            value={album}
            onChange={(e) => {
              setAlbum(e.target.value);
              setLimit(30);
            }}
          >
            {filters.map((f) => (
              <CmsElement as="option" cmsScope="experiences" key={f}>
                {f}
              </CmsElement>
            ))}
          </CmsElement>
        </CmsElement>
        <CmsElement as="p" cmsScope="experiences" role="status">
          {filtered.length} photographs
        </CmsElement>
      </CmsElement>
      <CmsElement as="div" cmsScope="experiences" className="gallery-grid">
        {shown.map((im, i) => (
          <CmsElement
            as="button"
            cmsScope="experiences"
            key={im.src}
            className="gallery-tile"
            onClick={(e) => open(i, e.currentTarget)}
            aria-label={'Enlarge ' + im.alt}
          >
            <Image
              cmsScope="experiences"
              src={im.src}
              alt={im.alt}
              fill
              sizes="(max-width: 550px) 50vw, (max-width: 1000px) 33vw, 25vw"
            />
            <CmsElement as="span" cmsScope="experiences">
              <CmsElement as="span" cmsScope="experiences">
                {im.album}
              </CmsElement>
              <Maximize2 size={17} />
            </CmsElement>
          </CmsElement>
        ))}
      </CmsElement>
      {!filtered.length ? (
        <CmsElement as="p" cmsScope="experiences" className="empty-state">
          No photographs match your search. Try another album or a different word.
        </CmsElement>
      ) : null}
      {filtered.length > limit ? (
        <CmsElement as="div" cmsScope="experiences" className="load-more">
          <CmsElement
            as="button"
            cmsScope="experiences"
            className="button button-outline"
            onClick={() => setLimit((n) => n + 30)}
          >
            Show more photographs
          </CmsElement>
          <CmsElement as="p" cmsScope="experiences">
            Showing {Math.min(limit, filtered.length)} of {filtered.length}
          </CmsElement>
        </CmsElement>
      ) : null}
      <CmsElement
        as="dialog"
        cmsScope="experiences"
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
        <CmsElement
          as="button"
          cmsScope="experiences"
          className="lightbox-close icon-button"
          aria-label="Close photograph"
          onClick={close}
        >
          <X />
        </CmsElement>
        {current ? (
          <>
            <CmsElement as="div" cmsScope="experiences" className="lightbox-photo">
              <Image
                cmsScope="experiences"
                src={current.src}
                alt={current.alt}
                fill
                sizes="95vw"
                quality={90}
                style={{ objectFit: 'contain' }}
              />
            </CmsElement>
            <CmsElement as="div" cmsScope="experiences" className="lightbox-bar">
              <CmsElement
                as="button"
                cmsScope="experiences"
                className="icon-button"
                aria-label="Previous photograph"
                onClick={() => setIndex((n) => (n - 1 + filtered.length) % filtered.length)}
              >
                <ChevronLeft />
              </CmsElement>
              <CmsElement as="p" cmsScope="experiences">
                {current.album}
                <CmsElement as="span" cmsScope="experiences">
                  {index + 1} / {filtered.length}
                </CmsElement>
              </CmsElement>
              <CmsElement
                as="button"
                cmsScope="experiences"
                className="icon-button"
                aria-label="Next photograph"
                onClick={() => setIndex((n) => (n + 1) % filtered.length)}
              >
                <ChevronRight />
              </CmsElement>
            </CmsElement>
          </>
        ) : null}
      </CmsElement>
    </CmsElement>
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
      <CmsElement
        as="button"
        cmsScope="experiences"
        className="video-card"
        onClick={() => {
          setPlaying(true);
          dialog.current?.showModal();
        }}
      >
        <Image
          cmsScope="experiences"
          src={poster}
          fill
          sizes="(max-width: 760px) 100vw, 50vw"
          alt={title}
        />
        <CmsElement as="span" cmsScope="experiences" className="play-badge">
          <Play fill="currentColor" size={22} />
        </CmsElement>
        <CmsElement as="span" cmsScope="experiences" className="video-caption">
          <CmsElement as="small" cmsScope="experiences">
            GODSON IN MOTION
          </CmsElement>
          <CmsElement as="strong" cmsScope="experiences">
            {title}
          </CmsElement>
          <CmsElement as="span" cmsScope="experiences">
            Watch school video
          </CmsElement>
        </CmsElement>
      </CmsElement>
      <CmsElement
        as="dialog"
        cmsScope="experiences"
        className="video-dialog"
        ref={dialog}
        aria-label={title}
        onCancel={() => setPlaying(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <CmsElement
          as="button"
          cmsScope="experiences"
          className="icon-button"
          aria-label="Close video"
          onClick={close}
        >
          <X />
        </CmsElement>
        {playing ? (
          <CmsElement
            as="iframe"
            cmsScope="experiences"
            title={title}
            src={'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1'}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : null}
        <CmsElement as="p" cmsScope="experiences">
          Video hosted on YouTube. Playback is subject to the source video’s availability.
        </CmsElement>
      </CmsElement>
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
    <CmsElement as="div" cmsScope="experiences" className="resource-search">
      <CmsElement as="label" cmsScope="experiences" className="search-field large">
        <Search size={23} />
        <CmsElement
          as="input"
          cmsScope="experiences"
          aria-label="Search school pages and documents"
          placeholder="Try ‘uniform’, ‘admissions’ or ‘library’"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </CmsElement>
      <CmsElement as="p" cmsScope="experiences" className="result-count" role="status">
        {query
          ? filtered.length + ' results for “' + query + '”'
          : 'Browse school pages and official documents'}
      </CmsElement>
      <CmsElement as="div" cmsScope="experiences" className="search-results">
        {filtered.map((item, i) => (
          <Link cmsScope="experiences" prefetch={false} key={item.route + i} href={item.route}>
            <CmsElement as="span" cmsScope="experiences">
              {item.route.startsWith('/documents') ? 'DOCUMENT' : 'SCHOOL INFORMATION'}
            </CmsElement>
            <CmsElement as="h2" cmsScope="experiences">
              {item.title}
            </CmsElement>
            <CmsElement as="p" cmsScope="experiences">
              {item.text.length > 150 ? item.text.slice(0, 150) + '…' : item.text}
            </CmsElement>
          </Link>
        ))}
      </CmsElement>
      {!filtered.length ? (
        <CmsElement as="div" cmsScope="experiences" className="empty-state">
          <BookOpen size={32} />
          <CmsElement as="h2" cmsScope="experiences">
            Let’s try another search.
          </CmsElement>
          <CmsElement as="p" cmsScope="experiences">
            No results yet. Try a shorter phrase, or contact the school for help.
          </CmsElement>
          <Link cmsScope="experiences" prefetch={false} href="/contact" className="text-link">
            Contact the school
          </Link>
        </CmsElement>
      ) : null}
    </CmsElement>
  );
}
