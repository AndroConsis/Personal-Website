import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  // An object, not a string: a plain string here would drop the root title
  // template for the pages below ("Profile" instead of "Profile | Prateek Rathore").
  title: {
    default: 'Space Explorer',
    template: '%s | Prateek Rathore',
  },
  description:
    'Navigate the Archive in 3D space. Dock at stations to explore the profile, projects, skills, and contact information of Prateek Rathore.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'The Archive | Prateek Rathore',
    url: './',
    title: 'Space Explorer | Prateek Rathore',
    description:
      'Navigate the Archive in 3D space. Dock at stations to explore the profile, projects, skills, and contact information.',
  },
  twitter: {
    card: 'summary',
    creator: '@AndroConsis',
    title: 'Space Explorer | Prateek Rathore',
    description: 'Navigate the Archive in 3D space. Dock at stations to explore.',
  },
};

export default function SpaceLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
