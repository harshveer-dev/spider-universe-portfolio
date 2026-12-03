import { getDimensionById, type DimensionId } from '../dimensions/themes';

export const APP_ROUTES = {
  home: '/',
  dimension: '/dimension/:id',
  episodes: '/episodes',
  secret: '/secret',
} as const;

export type ParsedRoute =
  | { page: 'home' }
  | { page: 'dimension'; dimensionId: DimensionId }
  | { page: 'episodes' }
  | { page: 'secret' };

export function getCurrentPath(): string {
  if (typeof window === 'undefined') return APP_ROUTES.home;
  return window.location.pathname || APP_ROUTES.home;
}

export function parseRoute(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/dimension/')) {
    const rawId = clean.slice('/dimension/'.length);
    return { page: 'dimension', dimensionId: getDimensionById(rawId).id };
  }
  if (clean === APP_ROUTES.episodes) return { page: 'episodes' };
  if (clean === APP_ROUTES.secret) return { page: 'secret' };
  return { page: 'home' };
}

export function pushRoutePath(path: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
  }
}
