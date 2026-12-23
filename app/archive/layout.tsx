import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// The site's first homepage. The homepage is now the 3D room, public/index.html.
export const metadata: Metadata = {
  alternates: { canonical: '/archive' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/archive',
    siteName: 'Prateek Rathore',
    title: 'The Archive | Prateek Rathore',
    description: 'Prateek Rathore’s career as a 3D archive: profile, skills, work history and projects.',
  },
};

export default function ArchiveLayout({ children }: { children: ReactNode }) {
  return children;
}
