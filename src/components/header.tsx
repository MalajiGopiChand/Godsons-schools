'use client';
import { CmsElement } from '@/components/cms/managed';

import { CmsImage as Image } from '@/components/cms/managed';
import { CmsLink as Link } from '@/components/cms/managed';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Search, Menu, X, ChevronDown, Phone, Mail, ExternalLink } from 'lucide-react';
import { useCms } from '@/components/cms/managed';

export function Header() {
  const { navigation, schoolInfo } = useCms().data.collections;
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
    <CmsElement
      as="header"
      cmsScope="@header"
      className="site-header"
      ref={header}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
      }}
    >
      <CmsElement as="div" cmsScope="@header" className="utility">
        <CmsElement as="div" cmsScope="@header" className="container utility-inner">
          <CmsElement as="span" cmsScope="@header">
            CBSE affiliated{' '}
            <CmsElement as="span" cmsScope="@header" className="utility-dot">
              ·
            </CmsElement>{' '}
            Affiliation no. {schoolInfo.affiliation}
          </CmsElement>
          <CmsElement as="div" cmsScope="@header">
            <CmsElement as="a" cmsScope="@header" href={schoolInfo.phoneHref}>
              <Phone size={13} /> {schoolInfo.phone}
            </CmsElement>
            <Link cmsScope="@header" prefetch={false} href="/parents" onClick={close}>
              Parent corner
            </Link>
            <Link
              cmsScope="@header"
              prefetch={false}
              href="/mandatory-public-disclosure"
              onClick={close}
            >
              Mandatory public disclosure <ExternalLink size={12} />
            </Link>
          </CmsElement>
        </CmsElement>
      </CmsElement>
      <CmsElement as="div" cmsScope="@header" className="main-nav container">
        <Link cmsScope="@header" prefetch={false} href="/" className="brand" onClick={close}>
          <Image
            cmsScope="@header"
            src="/images/legacy/images-image-logo.jpg"
            width={140}
            height={95}
            alt="Godson Public School original logo"
            priority
          />
          <CmsElement as="span" cmsScope="@header">
            {schoolInfo.name.split(' ')[0].toUpperCase()}
            <CmsElement as="span" cmsScope="@header">
              {schoolInfo.name.split(' ').slice(1).join(' ').toUpperCase()}
            </CmsElement>
            <CmsElement as="small" cmsScope="@header">
              CHENNAI · EST. 2011
            </CmsElement>
          </CmsElement>
        </Link>
        <CmsElement
          as="nav"
          cmsScope="@header"
          className="desktop-nav"
          aria-label="Main navigation"
        >
          {navigation.map((item) => (
            <CmsElement as="div" cmsScope="@header" className="nav-group" key={item.title}>
              <CmsElement
                as="button"
                cmsScope="@header"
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
              </CmsElement>
              {open === item.title ? (
                <CmsElement
                  as="div"
                  cmsScope="@header"
                  className="mega-menu"
                  id={'mega-' + item.title.replaceAll(' ', '-')}
                >
                  <CmsElement as="div" cmsScope="@header" className="mega-intro">
                    <CmsElement as="span" cmsScope="@header" className="eyebrow">
                      EXPLORE GODSON
                    </CmsElement>
                    <CmsElement as="h2" cmsScope="@header">
                      {item.title}
                    </CmsElement>
                    <CmsElement as="p" cmsScope="@header">
                      {item.description}
                    </CmsElement>
                    <Link
                      cmsScope="@header"
                      prefetch={false}
                      href={item.href}
                      onClick={close}
                      className="text-link"
                    >
                      Explore {item.title.toLowerCase()}
                    </Link>
                  </CmsElement>
                  <CmsElement as="div" cmsScope="@header" className="mega-links">
                    {item.links.map(([label, href]) => (
                      <Link
                        cmsScope="@header"
                        prefetch={false}
                        key={href}
                        href={href}
                        onClick={close}
                      >
                        {label}
                      </Link>
                    ))}
                  </CmsElement>
                  <Image
                    cmsScope="@header"
                    src="/images/legacy/images-image-slider-04.jpg"
                    alt="Students on a school visit"
                    width={400}
                    height={260}
                  />
                </CmsElement>
              ) : null}
            </CmsElement>
          ))}
          <Link
            cmsScope="@header"
            prefetch={false}
            href="/contact"
            className={pathname === '/contact' ? 'active' : ''}
            onClick={close}
          >
            Contact
          </Link>
        </CmsElement>
        <CmsElement as="div" cmsScope="@header" className="nav-actions">
          <Link
            cmsScope="@header"
            prefetch={false}
            href="/search"
            className="icon-button"
            aria-label="Search the website"
            onClick={close}
          >
            <Search size={20} />
          </Link>
          <Link
            cmsScope="@header"
            prefetch={false}
            href="/admissions/enquiry"
            className="button button-blue nav-enquire"
            onClick={close}
          >
            Enquire now
          </Link>
          <CmsElement
            as="button"
            cmsScope="@header"
            className="icon-button mobile-trigger"
            aria-label="Open navigation"
            onClick={() => mobile.current?.showModal()}
          >
            <Menu />
          </CmsElement>
        </CmsElement>
      </CmsElement>
      {open ? (
        <CmsElement
          as="button"
          cmsScope="@header"
          tabIndex={-1}
          className="mega-scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(null)}
        />
      ) : null}
      <CmsElement
        as="dialog"
        cmsScope="@header"
        ref={mobile}
        className="mobile-menu"
        aria-label="School navigation"
      >
        <CmsElement as="div" cmsScope="@header" className="mobile-top">
          <CmsElement as="span" cmsScope="@header">
            Explore Godson
          </CmsElement>
          <CmsElement
            as="button"
            cmsScope="@header"
            className="icon-button"
            aria-label="Close navigation"
            onClick={close}
          >
            <X />
          </CmsElement>
        </CmsElement>
        <Link cmsScope="@header" prefetch={false} className="mobile-home" href="/" onClick={close}>
          Home
        </Link>
        {navigation.map((item) => (
          <CmsElement as="details" cmsScope="@header" key={item.title}>
            <CmsElement as="summary" cmsScope="@header">
              {item.title}
              <ChevronDown size={20} />
            </CmsElement>
            <CmsElement as="div" cmsScope="@header">
              <Link cmsScope="@header" prefetch={false} href={item.href} onClick={close}>
                Explore {item.title}
              </Link>
              {item.links.map(([label, href]) => (
                <Link cmsScope="@header" prefetch={false} key={href} href={href} onClick={close}>
                  {label}
                </Link>
              ))}
            </CmsElement>
          </CmsElement>
        ))}
        <Link
          cmsScope="@header"
          prefetch={false}
          className="mobile-home"
          href="/contact"
          onClick={close}
        >
          Contact & visit
        </Link>
        <CmsElement as="div" cmsScope="@header" className="mobile-bottom">
          <Link
            cmsScope="@header"
            prefetch={false}
            href="/admissions/enquiry"
            className="button button-gold"
            onClick={close}
          >
            Admission enquiry
          </Link>
          <CmsElement as="a" cmsScope="@header" href={schoolInfo.phoneHref}>
            <Phone size={17} />
            {schoolInfo.phone}
          </CmsElement>
          <CmsElement as="a" cmsScope="@header" href={'mailto:' + schoolInfo.email}>
            <Mail size={17} />
            Email the school
          </CmsElement>
        </CmsElement>
      </CmsElement>
    </CmsElement>
  );
}
