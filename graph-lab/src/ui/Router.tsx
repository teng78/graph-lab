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

export function useRoute(): Route {
  const [, force] = React.useReducer((x: number) => x + 1, 0);
  React.useEffect(() => {
    listeners.add(force);
    return () => {
      listeners.delete(force);
    };
  }, []);
  return current;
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
        e.preventDefault();
        const [p, a] = href.replace(/^#\/?/, '').split('#');
        navigate(p, a);
      }}
    >
      {children}
    </a>
  );
}
