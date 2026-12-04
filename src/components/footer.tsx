'use client';
import { CmsElement } from '@/components/cms/managed';
import { CmsImage as Image } from '@/components/cms/managed';
import { CmsLink as Link } from '@/components/cms/managed';
import { MapPin, Phone, Mail } from 'lucide-react';
import { Facebook } from './facebook-icon';
import { useCms } from '@/components/cms/managed';

export function Footer() {
  const { schoolInfo } = useCms().data.collections;
  return (
    <CmsElement as="footer" cmsScope="@footer" className="site-footer">
      <CmsElement as="div" cmsScope="@footer" className="container">
        <CmsElement as="div" cmsScope="@footer" className="footer-top">
          <CmsElement as="div" cmsScope="@footer">
            <CmsElement as="span" cmsScope="@footer" className="eyebrow light">
              LET’S BEGIN A CONVERSATION
            </CmsElement>
            <CmsElement as="h2" cmsScope="@footer">
              A place for your child.
              <CmsElement as="br" cmsScope="@footer" />A community for your family.
            </CmsElement>
          </CmsElement>
          <Link
            cmsScope="@footer"
            prefetch={false}
            href="/admissions/enquiry"
            className="button button-gold"
          >
            Enquire about admissions
          </Link>
        </CmsElement>
        <CmsElement as="div" cmsScope="@footer" className="footer-grid">
          <CmsElement as="div" cmsScope="@footer" className="footer-brand">
            <Image
              cmsScope="@footer"
              src="/images/legacy/images-image-logo.jpg"
              width={140}
              height={95}
              alt="Godson Public School logo"
            />
            <CmsElement as="h3" cmsScope="@footer">
              {schoolInfo.name}
            </CmsElement>
            <CmsElement as="p" cmsScope="@footer">
              Shaping the world by the power of Truth.
            </CmsElement>
            <CmsElement
              as="a"
              cmsScope="@footer"
              href={schoolInfo.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Follow our community on Facebook"
            >
              <Facebook size={21} />
              <CmsElement as="span" cmsScope="@footer">
                Follow our community
              </CmsElement>
            </CmsElement>
          </CmsElement>
          <CmsElement as="div" cmsScope="@footer">
            <CmsElement as="h3" cmsScope="@footer">
              Discover Godson
            </CmsElement>
            <Link cmsScope="@footer" prefetch={false} href="/about">
              Our school
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/about/management">
              Our leadership
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/academics">
              Academics
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/facilities">
              Our facilities
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/campus-life">
              Campus life
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/gallery">
              Photo & video gallery
            </Link>
          </CmsElement>
          <CmsElement as="div" cmsScope="@footer">
            <CmsElement as="h3" cmsScope="@footer">
              Useful information
            </CmsElement>
            <Link cmsScope="@footer" prefetch={false} href="/admissions">
              Admissions
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/parents">
              Parent resources
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/academics/school-timings">
              School timings
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/parents/uniform">
              School uniform
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/mandatory-public-disclosure">
              Public disclosure
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/about/school-details">
              Official school records
            </Link>
          </CmsElement>
          <CmsElement as="div" cmsScope="@footer" className="footer-contact">
            <CmsElement as="h3" cmsScope="@footer">
              Find us in Chennai
            </CmsElement>
            <CmsElement
              as="a"
              cmsScope="@footer"
              href={schoolInfo.directions}
              target="_blank"
              rel="noreferrer"
            >
              <MapPin size={18} />
              <CmsElement as="span" cmsScope="@footer">
                {schoolInfo.address}
              </CmsElement>
            </CmsElement>
            <CmsElement as="a" cmsScope="@footer" href={schoolInfo.phoneHref}>
              <Phone size={17} />
              {schoolInfo.phone}
            </CmsElement>
            <CmsElement as="a" cmsScope="@footer" href={schoolInfo.mobileHref}>
              <Phone size={17} />
              {schoolInfo.mobile}
            </CmsElement>
            <CmsElement as="a" cmsScope="@footer" href={'mailto:' + schoolInfo.email}>
              <Mail size={17} />
              <CmsElement as="span" cmsScope="@footer">
                {schoolInfo.email}
              </CmsElement>
            </CmsElement>
          </CmsElement>
        </CmsElement>
        <CmsElement as="div" cmsScope="@footer" className="footer-bottom">
          <CmsElement as="span" cmsScope="@footer">
            © {new Date().getFullYear()} {schoolInfo.name}
          </CmsElement>
          <CmsElement as="div" cmsScope="@footer">
            <Link cmsScope="@footer" prefetch={false} href="/privacy-policy">
              Privacy
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/accessibility">
              Accessibility
            </Link>
            <Link cmsScope="@footer" prefetch={false} href="/search">
              Site search
            </Link>
            <CmsElement as="a" cmsScope="@footer" href="#top">
              Back to top ↑
            </CmsElement>
          </CmsElement>
        </CmsElement>
      </CmsElement>
    </CmsElement>
  );
}
