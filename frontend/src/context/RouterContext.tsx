'use client';

import React, { Suspense } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter as useNextRouter, useSearchParams } from 'next/navigation';

export function RouterProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useRouter() {
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const nextRouter = useNextRouter();

  const search = searchParams?.toString() ? `?${searchParams.toString()}` : '';
  const query = new URLSearchParams(searchParams?.toString() || '');

  const navigate = (to: string, options?: { replace?: boolean }) => {
    if (options?.replace) {
      nextRouter.replace(to);
    } else {
      nextRouter.push(to);
    }
  };

  return { pathname, search, query, navigate };
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

export function Link({ href, children, ...rest }: LinkProps) {
  return (
    <NextLink href={href} {...rest}>
      {children}
    </NextLink>
  );
}
