import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Prateek Rathore — Engineering Manager available for strategic technical consultations, leadership opportunities, and architecture reviews.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'The Archive | Prateek Rathore',
    url: './',
    title: 'Contact | Prateek Rathore',
    description:
      'Get in touch with Prateek Rathore — available for technical consultations, leadership opportunities, and architecture reviews.',
  },
  twitter: {
    card: 'summary',
    creator: '@AndroConsis',
    title: 'Contact | Prateek Rathore',
    description:
      'Get in touch with Prateek Rathore — available for technical consultations, leadership opportunities, and architecture reviews.',
  },
};

export default function ContactLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
