import Link from 'next/link';
import type { Metadata } from 'next';
import { ClipboardList, ShieldCheck } from 'lucide-react';
import SiteNav from '../components/SiteNav';
import RequestForm from './RequestForm';

export const metadata: Metadata = {
  title: { absolute: 'Request a Quote | Landscaping & Property Care, Georgian Bay' },
  description:
    'Request a Georgian Edge quote for cleanups, landscape refreshes, planting, pruning, property management or winter check-ins around Georgian Bay.',
  alternates: { canonical: '/request-work' },
  openGraph: {
    title: 'Request a Quote | Landscaping & Property Care, Georgian Bay',
    url: '/request-work',
    description:
      'Share your property details, timing, photos, and the outdoor work or property management support you want quoted.',
    images: [
      {
        url: '/photos/stephen-uploaded/georgian-edge-owned-06.jpg',
        width: 721,
        height: 1280,
        alt: 'Georgian Edge Inc. property care request and project work',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Request a Quote | Landscaping & Property Care, Georgian Bay',
    description:
      'Share your property details, timing, photos, and the outdoor work or property management support you want quoted.',
    images: ['/photos/stephen-uploaded/georgian-edge-owned-06.jpg'],
  },
};

const phoneDisplay = '705-441-1215';
const phoneHref = 'tel:+17054411215';
const facebookUrl = 'https://www.facebook.com/GeorgianEdgeLandscaping/';
const instagramUrl = 'https://www.instagram.com/georgianedgeinc/';

const requestWorkSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      '@id': 'https://georgianedgeinc.ca/request-work#webpage',
      url: 'https://georgianedgeinc.ca/request-work',
      name: 'Request work from Georgian Edge Inc.',
      description:
        'Start a quote request for Georgian Edge Inc. property care, garden cleanup, landscape refresh, planting, pruning, property management, cottage support, or aerial property photography services.',
      inLanguage: 'en-CA',
      isPartOf: { '@id': 'https://georgianedgeinc.ca/#website' },
      about: { '@id': 'https://georgianedgeinc.ca/#business' },
      potentialAction: {
        '@type': 'CommunicateAction',
        name: 'Request property care work',
        target: 'https://georgianedgeinc.ca/request-work',
        recipient: { '@id': 'https://georgianedgeinc.ca/#business' },
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': 'https://georgianedgeinc.ca/request-work#breadcrumbs',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://georgianedgeinc.ca/' },
        { '@type': 'ListItem', position: 2, name: 'Request work', item: 'https://georgianedgeinc.ca/request-work' },
      ],
    },
  ],
};

export default function RequestWorkPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(requestWorkSchema) }}
      />
      <section className="pageHero requestHero">
        <SiteNav />
        <div className="wrap pageHeroInner">
          <p className="eyebrow">Request work</p>
          <h1 className="serif">Request a quote for property care or landscaping.</h1>
          <p className="lead">Use the Georgian Edge request form to share your property details, photos, timing, and the outdoor work or property management support you want quoted.</p>
        </div>
      </section>

      <section className="requestPanel wrap">
        <div className="requestPhoto" aria-hidden="true"></div>
        <div className="requestCard">
          <ClipboardList size={34} />
          <h2 className="serif">Start your request</h2>
          <p>Fill out the form below and your request comes straight to Stephen &amp; Kassidy — no third-party form and no account to create. The more you can share about the property and the work, the faster we can follow up with next steps.</p>
          <RequestForm />
        </div>
        <div className="requestSteps">
          <div><span>1</span><p>Describe the cleanup, landscape build or refresh, planting, pruning, pond-edge repair, inspection, seasonal support, or property care you need.</p></div>
          <div><span>2</span><p>Add your contact info, property address, timing, and photos if helpful.</p></div>
          <div><span>3</span><p>Georgian Edge reviews the request and follows up with the next step.</p></div>
        </div>
      </section>

      <section className="trustStrip wrap">
        <ShieldCheck size={22} />
        <p>Requests go straight to Georgian Edge — no third-party forms or middlemen. Stephen &amp; Kassidy read every request personally.</p>
      </section>

      <section className="cta wrap">
        <h2 className="serif">Not ready to fill out the form?</h2>
        <p>You can still call, email, or reach Georgian Edge through Facebook and Instagram.</p>
        <div className="contactActions">
          <a className="btn primary" href={phoneHref}>Call {phoneDisplay}</a>
          <Link className="contactLink" href="mailto:georgianedgeinc@gmail.com">Email</Link>
          <a className="contactLink" href={facebookUrl} target="_blank" rel="noopener noreferrer">Facebook</a>
          <a className="contactLink" href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
      </section>
    </main>
  );
}
