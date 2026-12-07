'use client';

/**
 * Shim de compatibilidad: expone la API de react-router-dom
 * implementada sobre next/navigation y next/link.
 * Permite reutilizar los componentes existentes sin reescribirlos.
 */

import React, { useEffect, useState } from 'react';
import NextLink from 'next/link';
import {
  useRouter,
  usePathname,
  useParams as useNextParams,
  useSearchParams as useNextSearchParams,
} from 'next/navigation';

const STATE_PREFIX = 'rr-nav-state:';
const NAV_EVENT = 'rr-nav';

function dispatchNavEvent() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(NAV_EVENT));
  }
}

export function useNavigate() {
  const router = useRouter();
  return (to, options = {}) => {
    if (typeof to === 'number') {
      if (to < 0) router.back();
      else router.forward();
      dispatchNavEvent();
      return;
    }
    if (options.state !== undefined) {
      try {
        sessionStorage.setItem(STATE_PREFIX + to, JSON.stringify(options.state));
      } catch (e) {
        // sessionStorage no disponible
      }
    }
    const navigate = options.replace ? router.replace : router.push;
    navigate.call(router, to);
    dispatchNavEvent();
  };
}

export function useLocation() {
  const pathname = usePathname();
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const handler = () => forceUpdate((n) => n + 1);
    window.addEventListener(NAV_EVENT, handler);
    return () => window.removeEventListener(NAV_EVENT, handler);
  }, []);

  let search = '';
  let state = null;
  if (typeof window !== 'undefined') {
    search = window.location.search;
    try {
      const raw = sessionStorage.getItem(STATE_PREFIX + pathname);
      if (raw) state = JSON.parse(raw);
    } catch (e) {
      state = null;
    }
  }

  return { pathname, search, hash: '', state, key: 'default' };
}

export function useParams() {
  return useNextParams();
}

export function useSearchParams() {
  const params = useNextSearchParams();
  return [params, () => {}];
}

export function Link({ to, replace, children, ...props }) {
  return (
    <NextLink href={to} replace={replace} {...props}>
      {children}
    </NextLink>
  );
}

export const NavLink = Link;

export function Navigate({ to, replace = false }) {
  const router = useRouter();
  useEffect(() => {
    if (replace) router.replace(to);
    else router.push(to);
    dispatchNavEvent();
  }, [to, replace, router]);
  return null;
}

// Stubs para que archivos legados (App.js/App.tsx) no rompan si se importan
export const BrowserRouter = ({ children }) => <>{children}</>;
export const HashRouter = ({ children }) => <>{children}</>;
export const MemoryRouter = ({ children }) => <>{children}</>;
export const Routes = ({ children }) => <>{children}</>;
export const Route = () => null;
export const Outlet = () => null;
export const useOutlet = () => null;
export const useOutletContext = () => null;
export const useNavigationType = () => 'PUSH';
export const useBlocker = () => () => {};
export const useBeforeUnload = () => {};
