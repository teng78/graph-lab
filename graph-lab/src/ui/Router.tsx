// 极简 hash 路由：#/section-id 或 #/section-id#anchor
import React from 'react';

export interface Route {
  path: string;
  anchor?: string;
}

function parse(hash: string): Route {
  const raw = hash.replace(/^#/, '');
  const [path, anchor] = raw.split('#');
  return { path: path.replace(/^\//, ''), anchor };
}

const listeners = new Set<() => void>();
let current: Route = typeof window === 'undefined' ? { path: '' } : parse(window.location.hash);

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    current = parse(window.location.hash);
    listeners.forEach((l) => l());
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useRoute(): Route {
  return React.useSyncExternalStore(subscribe, () => current, () => current);
}

export function navigate(path: string, anchor?: string) {
  const next = `#/${path}${anchor ? `#${anchor}` : ''}`;
  if (window.location.hash === next) {
    current = parse(next);
    listeners.forEach((l) => l());
  } else {
    window.location.hash = next;
  }
}

export function Link({
  to,
  children,
  className,
}: {
  to: string;
  children: React.ReactNode;
  className?: string;
}) {
  const href = to.startsWith('#') ? to : `#/${to}`;
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        const [p, a] = href.replace(/^#\/?/, '').split('#');
        navigate(p, a);
      }}
    >
      {children}
    </a>
  );
}
