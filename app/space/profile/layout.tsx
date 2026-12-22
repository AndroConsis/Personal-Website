import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Profile',
  description:
    'Engineering Manager with 10+ years of experience in full-stack development, scalable architecture, and team leadership across Fintech, Healthcare, and Analytics.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'The Archive | Prateek Rathore',
    url: './',
    title: 'Profile | Prateek Rathore',
    description:
      'Engineering Manager with 10+ years of experience in full-stack development, scalable architecture, and team leadership.',
  },
  twitter: {
    card: 'summary',
    creator: '@AndroConsis',
    title: 'Profile | Prateek Rathore',
    description:
      'Engineering Manager with 10+ years of experience in full-stack development, scalable architecture, and team leadership.',
  },
};

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
