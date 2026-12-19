'use client';
// The bottom tab bar, in the dark panel style (components/panel.tsx): text tabs, with the orange arrow cursor on the
// current one.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Arrow, UI } from './panel';

const ITEMS = [
  { href: '/', label: 'Room' },
  { href: '/progress', label: 'Progress' },
  { href: '/shop', label: 'Shop' },
  { href: '/manage', label: 'Manage' },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="font-pixel fixed inset-x-0 bottom-0 z-30 px-2.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2" style={{ background: UI.navyDeep }}>
      <ul className="ui-panel mx-auto flex h-10 max-w-[calc(28rem-1.25rem)] items-center justify-around px-1">
        {ITEMS.map(({ href, label }) => {
          const active = href === '/' ? path === '/' : path.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                aria-label={label}
                className="flex items-center gap-2 px-1.5 py-1.5 text-[11px] uppercase leading-none tracking-wider"
                style={{ color: active ? UI.orange : UI.cream }}
              >
                {active && <Arrow size={9} current nudge />}
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
