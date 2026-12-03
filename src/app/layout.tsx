import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
const headingFont = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/manrope/files/manrope-latin-500-normal.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../node_modules/@fontsource/manrope/files/manrope-latin-700-normal.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-manrope',
  display: 'swap',
  preload: false,
});
const bodyFont = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2',
      weight: '600',
      style: 'normal',
    },
  ],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
});
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { schoolInfo, siteUrl } from '@/lib/content';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Godson Public School | A place to learn. A place to belong.',
    template: '%s | Godson Public School',
  },
  description:
    'Discover Godson Public School, a CBSE affiliated school in Surapet, Chennai. Explore academics, school life, admissions and a community built on care and character.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'Godson Public School',
    images: [
      {
        url: '/images/legacy/images-image-slider-04.jpg',
        width: 1600,
        height: 571,
        alt: 'Godson Public School students',
      },
    ],
  },
  robots:
    process.env.VERCEL_ENV === 'preview'
      ? { index: false, follow: false }
      : { index: true, follow: true },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/images/legacy/images-favicon.png' },
};
export const viewport: Viewport = { themeColor: '#082D49' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'School',
    name: schoolInfo.name,
    url: siteUrl(),
    telephone: '+91-44-25656611',
    email: schoolInfo.email,
    foundingDate: '2011',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No. 6, Surapet Main Road, Thirumal Nagar',
      addressLocality: 'Chennai',
      addressRegion: 'Tamil Nadu',
      postalCode: '600099',
      addressCountry: 'IN',
    },
    sameAs: [schoolInfo.facebook],
  };
  return (
    <html lang="en" className={headingFont.variable + ' ' + bodyFont.variable}>
      <body id="top">
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <Header />
        {children}
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replaceAll('<', '\\u003c'),
          }}
        />
      </body>
    </html>
  );
}
