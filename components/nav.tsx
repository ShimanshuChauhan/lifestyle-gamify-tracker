'use client';
import { BarChart3, Map as MapIcon, Settings2, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/', label: 'Journey', icon: MapIcon },
  { href: '/progress', label: 'Progress', icon: BarChart3 },
  { href: '/shop', label: 'Shop', icon: ShoppingBag },
  { href: '/manage', label: 'Manage', icon: Settings2 },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-emerald-900/10 bg-[var(--paper)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto flex max-w-md justify-around">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? path === '/' : path.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-0.5 px-4 py-2 text-[11px] font-semibold ${active ? 'text-emerald-900' : 'text-emerald-900/45'}`}
              >
                <Icon className="h-5 w-5" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
