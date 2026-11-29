'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { isActivePath } from '@/lib/nav';

interface NavLinkProps {
  href: string;
  children: ReactNode;
}

// FS 7장 AppHeader, DESIGN-V3 6-1: 가지색 헤더의 메뉴 링크. 현재 메뉴는 흰색 굵게, 나머지는 옅은 글자
export function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = isActivePath(pathname, href);

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={`transition-colors ${
        isActive ? 'font-bold text-on-cover' : 'text-on-cover-sub hover:text-on-cover'
      }`}
    >
      {children}
    </Link>
  );
}
