import type { Metadata, Viewport } from 'next';
import '@fontsource/caveat/400.css';
import './globals.css';
import { person } from '@/data/content';

export const metadata: Metadata = {
  title: 'Santhosh V P — Full Stack Developer Portfolio 2026',
  description: person.summary,
  openGraph: { title: 'Santhosh V P — Full Stack Developer', description: person.summary, type: 'website', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', images: ['/opengraph-image'] },
};
export const viewport: Viewport = { themeColor: '#efeeea' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const schema = { '@context': 'https://schema.org', '@type': 'Person', name: person.name, jobTitle: person.role, email: person.email, sameAs: [person.linkedin, person.github] };
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />{children}</body></html>;
}


