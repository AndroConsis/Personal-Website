import { DATA } from '@/lib/archive-data';
import HiddenLink from './HiddenLink';

const LINKS = [
  { href: '/space', label: 'Explore the Archive in 3D space' },
  { href: '/space/profile', label: 'Profile' },
  { href: '/space/projects', label: 'Projects' },
  { href: '/space/skills', label: 'Skills' },
  { href: '/space/contact', label: 'Contact' },
  { href: '/tidy/', label: 'Tidy – Disk Space Cleaner for Mac', isStatic: true },
  { href: '/scan-box-text-scanner', label: 'ScanBox OCR: Text Scanner for iPhone' },
  { href: '/resume.html', label: 'Resume', isStatic: true },
];

// Text version of the 3D homepage. The canvas has no readable text of its own,
// so this carries the same content for search engines and screen readers.
export default function ArchiveText() {
  return (
    <>
      <div className="sr-only">
        <h1>Prateek Rathore, Engineering Manager in Pune, India</h1>
        {Object.entries(DATA).map(([id, { title, content }]) => (
          <section key={id}>
            <h2>{title}</h2>
            <p className="whitespace-pre-line">{content}</p>
          </section>
        ))}
      </div>
      <nav aria-label="Pages">
        {LINKS.map(link => <HiddenLink key={link.href} {...link} />)}
      </nav>
    </>
  );
}
