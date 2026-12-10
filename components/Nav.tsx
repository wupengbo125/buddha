'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleDot, User, BookOpen, Compass, Mountain } from 'lucide-react';
import { SkinUnlockWatcher } from './SkinUnlockWatcher';

const items = [
  { href: '/', label: '念诵', icon: CircleDot },
  { href: '/practices', label: '发愿', icon: BookOpen },
  { href: '/journey', label: '西游', icon: Mountain },
  { href: '/discover', label: '发现', icon: Compass },
  { href: '/settings', label: '我的', icon: User },
];

export function Nav() {
  const pathname = usePathname();
  const active = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/practices') return pathname === '/practices' || pathname.startsWith('/counter/');
    if (href === '/journey') return pathname.startsWith('/journey');
    if (href === '/discover') return pathname.startsWith('/discover');
    return pathname === href;
  };

  return (
    <>
      <nav className="bottom-nav" aria-label="主导航">
        <ul className="flex w-full">
          {items.map((it) => {
            const on = active(it.href);
            return (
              <li key={it.href} className="flex-1">
                <Link
                  href={it.href}
                  aria-current={on ? 'page' : undefined}
                  className={`nav-item ${on ? 'nav-item-active' : ''}`}
                >
                  <it.icon size={21} strokeWidth={on ? 2 : 1.6} />
                  <span>{it.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <SkinUnlockWatcher />
    </>
  );
}
