/**
 * Routeur minimal par hash (#/…) : compatible hébergement statique, bouton retour d'iOS,
 * aucune configuration serveur. Remplaçable par React Router si besoin.
 */
import { useSyncExternalStore } from 'react';

function current() {
  const h = typeof location !== 'undefined' ? location.hash.replace(/^#/, '') : '';
  return h || '/';
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export function useRoute(): string {
  return useSyncExternalStore(subscribe, current, () => '/');
}

export function navigate(path: string, opts: { replace?: boolean } = {}) {
  if (opts.replace) location.replace(`#${path}`);
  else location.hash = path;
  window.scrollTo(0, 0);
}

export function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/');
  const a = path.split('?')[0]!.split('/');
  if (p.length !== a.length) return null;
  const out: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i]!.startsWith(':')) out[p[i]!.slice(1)] = decodeURIComponent(a[i]!);
    else if (p[i] !== a[i]) return null;
  }
  return out;
}
