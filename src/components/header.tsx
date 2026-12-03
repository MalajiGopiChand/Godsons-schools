'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Search, Menu, X, ChevronDown, Phone, Mail, ExternalLink } from 'lucide-react';
import { navigation, schoolInfo } from '@/lib/config';

export function Header() {
  const pathname = usePathname();
  const mobile = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const trigger = header.current?.querySelector<HTMLButtonElement>(
          '.nav-group > button[aria-expanded="true"]',
        );
        setOpen(null);
        trigger?.focus();
      }
    };
    document.addEventListener('keydown', handle);
    return () => document.removeEventListener('keydown', handle);
  }, []);
  function close() {
    setOpen(null);
    mobile.current?.close();
  }
  return (
    <header
      className="site-header"
      ref={header}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
      }}
    >
      <div className="utility">
        <div className="container utility-inner">
          <span>
            CBSE affiliated <span className="utility-dot">·</span> Affiliation no. 1930368
          </span>
          <div>
            <a href={schoolInfo.phoneHref}>
              <Phone size={13} /> {schoolInfo.phone}
            </a>
            <Link prefetch={false} href="/parents" onClick={close}>
              Parent corner
            </Link>
            <Link prefetch={false} href="/mandatory-public-disclosure" onClick={close}>
              Mandatory public disclosure <ExternalLink size={12} />
            </Link>
          </div>
        </div>
      </div>
      <div className="main-nav container">
        <Link prefetch={false} href="/" className="brand" onClick={close}>
          <Image
            src="/images/legacy/images-image-logo.jpg"
            width={140}
            height={95}
            alt="Godson Public School original logo"
            priority
          />
          <span>
            GODSON<span>PUBLIC SCHOOL</span>
            <small>CHENNAI · EST. 2011</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <div className="nav-group" key={item.title}>
              <button
                aria-expanded={open === item.title}
                aria-controls={'mega-' + item.title.replaceAll(' ', '-')}
                className={
                  (pathname.startsWith(item.href) ? 'active ' : '') +
                  (open === item.title ? 'open' : '')
                }
                onClick={() => setOpen(open === item.title ? null : item.title)}
              >
                {item.title}
                <ChevronDown size={11} />
              </button>
              {open === item.title ? (
                <div className="mega-menu" id={'mega-' + item.title.replaceAll(' ', '-')}>
                  <div className="mega-intro">
                    <span className="eyebrow">EXPLORE GODSON</span>
                    <h2>{item.title}</h2>
                    <p>{item.description}</p>
                    <Link prefetch={false} href={item.href} onClick={close} className="text-link">
                      Explore {item.title.toLowerCase()}
                    </Link>
                  </div>
                  <div className="mega-links">
                    {item.links.map(([label, href]) => (
                      <Link prefetch={false} key={href} href={href} onClick={close}>
                        {label}
                      </Link>
                    ))}
                  </div>
                  <Image
                    src="/images/legacy/images-image-slider-04.jpg"
                    alt="Students on a school visit"
                    width={400}
                    height={260}
                  />
                </div>
              ) : null}
            </div>
          ))}
          <Link
            prefetch={false}
            href="/contact"
            className={pathname === '/contact' ? 'active' : ''}
            onClick={close}
          >
            Contact
          </Link>
        </nav>
        <div className="nav-actions">
          <Link
            prefetch={false}
            href="/search"
            className="icon-button"
            aria-label="Search the website"
            onClick={close}
          >
            <Search size={20} />
          </Link>
          <Link
            prefetch={false}
            href="/admissions/enquiry"
            className="button button-blue nav-enquire"
            onClick={close}
          >
            Enquire now
          </Link>
          <button
            className="icon-button mobile-trigger"
            aria-label="Open navigation"
            onClick={() => mobile.current?.showModal()}
          >
            <Menu />
          </button>
        </div>
      </div>
      {open ? (
        <button
          tabIndex={-1}
          className="mega-scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(null)}
        />
      ) : null}
      <dialog ref={mobile} className="mobile-menu" aria-label="School navigation">
        <div className="mobile-top">
          <span>Explore Godson</span>
          <button className="icon-button" aria-label="Close navigation" onClick={close}>
            <X />
          </button>
        </div>
        <Link prefetch={false} className="mobile-home" href="/" onClick={close}>
          Home
        </Link>
        {navigation.map((item) => (
          <details key={item.title}>
            <summary>
              {item.title}
              <ChevronDown size={20} />
            </summary>
            <div>
              <Link prefetch={false} href={item.href} onClick={close}>
                Explore {item.title}
              </Link>
              {item.links.map(([label, href]) => (
                <Link prefetch={false} key={href} href={href} onClick={close}>
                  {label}
                </Link>
              ))}
            </div>
          </details>
        ))}
        <Link prefetch={false} className="mobile-home" href="/contact" onClick={close}>
          Contact & visit
        </Link>
        <div className="mobile-bottom">
          <Link
            prefetch={false}
            href="/admissions/enquiry"
            className="button button-gold"
            onClick={close}
          >
            Admission enquiry
          </Link>
          <a href={schoolInfo.phoneHref}>
            <Phone size={17} />
            {schoolInfo.phone}
          </a>
          <a href={'mailto:' + schoolInfo.email}>
            <Mail size={17} />
            Email the school
          </a>
        </div>
      </dialog>
    </header>
  );
}
