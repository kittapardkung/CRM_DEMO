import type { Metadata } from 'next';
import { Prompt } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StickyMobileBar from '@/components/StickyMobileBar';
import CtaTracker from '@/components/CtaTracker';
import { dealer } from '@/lib/data/dealer';
import { GA_MEASUREMENT_ID, SITE_URL } from '@/lib/seo';

const prompt = Prompt({
  variable: '--font-prompt',
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'WULING CHONBURI | ตัวแทนจำหน่ายวู่หลิง ชลบุรี ภาคตะวันออก',
    template: '%s | WULING CHONBURI',
  },
  description: 'ตัวแทนจำหน่ายวู่หลิง (WULING) อย่างเป็นทางการ ประจำชลบุรีและภาคตะวันออก ดูรถทุกรุ่น ราคา สเปก โปรโมชั่น และลงทะเบียนทดลองขับ',
  openGraph: {
    type: 'website',
    locale: 'th_TH',
    siteName: 'WULING CHONBURI',
    images: [`${SITE_URL}/assets/wuling-chonburi-logo.jpg`],
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Controls the site name Google shows next to the favicon in search results
// (developers.google.com/search/docs/appearance/site-names) — Google reads
// this ahead of og:site_name. "WULING JT GROUP" is listed as the preferred
// name per the user's request; "WULING CHONBURI" is the alternate since
// that's what the page content itself (logo alt text, H1) actually says —
// Google checks the requested name against on-page consistency, so the
// alternate is a real fallback if it declines the first choice, not padding.
const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'WULING JT GROUP',
  alternateName: ['WULING CHONBURI'],
  url: SITE_URL,
};

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AutoDealer',
  name: dealer.name,
  alternateName: dealer.alternateName,
  telephone: dealer.phoneDisplay,
  email: dealer.email,
  url: SITE_URL,
  areaServed: dealer.serviceAreas,
  image: `${SITE_URL}/assets/wuling-chonburi-logo.jpg`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: dealer.addressStreet,
    addressRegion: dealer.addressRegion,
    postalCode: dealer.postalCode,
    addressCountry: 'TH',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: dealer.latitude,
    longitude: dealer.longitude,
  },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '08:30',
    closes: '17:00',
  },
  hasMap: dealer.mapsUrl,
  sameAs: [dealer.gbpUrl, dealer.facebookUrl],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={prompt.variable}>
      <body style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/*
          A plain literal <script> tag (not next/script strategy="beforeInteractive"),
          so crawlers that only fetch raw HTML — not all of them execute JS, notably
          several AEO/GEO answer-engine crawlers — can read the sitewide NAP/AutoDealer
          schema without waiting on client-side hydration.
        */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        {/* Preview visits must not count in the live GA4 numbers. */}
        {process.env.VERCEL_ENV !== 'preview' && (<>
        <Script strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        </>)}
        <Header />
        <main style={{ flex: '1 0 auto', width: '100%' }}>{children}</main>
        <Footer />
        <StickyMobileBar />
        <CtaTracker />
      </body>
    </html>
  );
}
