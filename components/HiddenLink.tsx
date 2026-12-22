import Link from 'next/link';

interface HiddenLinkProps {
  href: string;
  label: string;
  /** Set for files in public/, which the Next.js router doesn't know about. */
  isStatic?: boolean;
}

const CLASS_NAME =
  'sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-1/2 focus:-translate-x-1/2 focus:z-[500] focus:px-4 focus:py-2 focus:border focus:border-emerald-500/40 focus:bg-black focus:font-mono focus:text-xs focus:text-emerald-500';

// Visually hidden until it receives keyboard focus, like a skip link.
export default function HiddenLink({ href, label, isStatic = false }: HiddenLinkProps) {
  if (isStatic) return <a href={href} className={CLASS_NAME}>{label}</a>;
  return <Link href={href} prefetch={false} className={CLASS_NAME}>{label}</Link>;
}
