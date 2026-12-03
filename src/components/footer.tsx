import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Phone, Mail } from 'lucide-react';
import { Facebook } from './facebook-icon';
import { schoolInfo } from '@/lib/config';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <span className="eyebrow light">LET’S BEGIN A CONVERSATION</span>
            <h2>
              A place for your child.
              <br />A community for your family.
            </h2>
          </div>
          <Link prefetch={false} href="/admissions/enquiry" className="button button-gold">
            Enquire about admissions
          </Link>
        </div>
        <div className="footer-grid">
          <div className="footer-brand">
            <Image
              src="/images/legacy/images-image-logo.jpg"
              width={140}
              height={95}
              alt="Godson Public School logo"
            />
            <h3>Godson Public School</h3>
            <p>Shaping the world by the power of Truth.</p>
            <a
              href={schoolInfo.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Follow our community on Facebook"
            >
              <Facebook size={21} />
              <span>Follow our community</span>
            </a>
          </div>
          <div>
            <h3>Discover Godson</h3>
            <Link prefetch={false} href="/about">
              Our school
            </Link>
            <Link prefetch={false} href="/about/management">
              Our leadership
            </Link>
            <Link prefetch={false} href="/academics">
              Academics
            </Link>
            <Link prefetch={false} href="/facilities">
              Our facilities
            </Link>
            <Link prefetch={false} href="/campus-life">
              Campus life
            </Link>
            <Link prefetch={false} href="/gallery">
              Photo & video gallery
            </Link>
          </div>
          <div>
            <h3>Useful information</h3>
            <Link prefetch={false} href="/admissions">
              Admissions
            </Link>
            <Link prefetch={false} href="/parents">
              Parent resources
            </Link>
            <Link prefetch={false} href="/academics/school-timings">
              School timings
            </Link>
            <Link prefetch={false} href="/parents/uniform">
              School uniform
            </Link>
            <Link prefetch={false} href="/mandatory-public-disclosure">
              Public disclosure
            </Link>
            <Link prefetch={false} href="/about/school-details">
              Official school records
            </Link>
          </div>
          <div className="footer-contact">
            <h3>Find us in Chennai</h3>
            <a href={schoolInfo.directions} target="_blank" rel="noreferrer">
              <MapPin size={18} />
              <span>
                No. 6, Surapet Main Road,
                <br />
                Thirumal Nagar, Chennai – 600099,
                <br />
                Tamil Nadu, India
              </span>
            </a>
            <a href={schoolInfo.phoneHref}>
              <Phone size={17} />
              {schoolInfo.phone}
            </a>
            <a href={schoolInfo.mobileHref}>
              <Phone size={17} />
              {schoolInfo.mobile}
            </a>
            <a href={'mailto:' + schoolInfo.email}>
              <Mail size={17} />
              <span>{schoolInfo.email}</span>
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Godson Public School</span>
          <div>
            <Link prefetch={false} href="/privacy-policy">
              Privacy
            </Link>
            <Link prefetch={false} href="/accessibility">
              Accessibility
            </Link>
            <Link prefetch={false} href="/search">
              Site search
            </Link>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
