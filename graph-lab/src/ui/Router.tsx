// 极简 hash 路由：#/section-id 或 #/section-id#anchor
import React from 'react';

export interface Route {
  path: string;
  anchor?: string;
}

function parse(hash: string): Route {
  const raw = hash.replace(/#q-\d+\.\d+$/, '').replace(/^#/, '');
  const [path, anchor] = raw.split('#');
  return { path: path.replace(/^\//, ''), anchor };
}

const listeners = new Set<() => void>();
let current: Route = typeof window === 'undefined' ? { path: '' } : parse(window.location.hash);

const questionFromHash = () => window.location.hash.match(/#q-(\d+\.\d+)$/)?.[1];
let currentQuestion = typeof window === 'undefined' ? undefined : questionFromHash();

function updateHash() {
  const next = parse(window.location.hash);
  // 只开关详解时保留底下讲义的对象、滚动位置、答题和实验状态。
  if (next.path !== current.path || next.anchor !== current.anchor) current = next;
  currentQuestion = questionFromHash();
  listeners.forEach(l => l());
}

if (typeof window !== 'undefined') window.addEventListener('hashchange', updateHash);

export function useQuestionId() {
  return React.useSyncExternalStore(subscribe, () => currentQuestion, () => undefined);
}

export function openQuestion(id: string) {
  const base = location.hash.replace(/#q-\d+\.\d+$/, '');
  const hash = base + '#q-' + id;
  if (currentQuestion) history.replaceState(history.state, '', hash);
  else history.pushState({ readingHash: base }, '', hash);
  updateHash();
}

export function closeQuestion() {
  const base = location.hash.replace(/#q-\d+\.\d+$/, '');
  if (history.state?.readingHash === base) history.back();
  else {
    history.replaceState(null, '', base);
    updateHash();
  }
}

/** 链接有完整的可复制地址。普通点击留在当前讲义，新标签页打开题目所属的小节。 */
export function QuestionLink({ id, section, children, className, label }: {
  id: string; section: string; children: React.ReactNode; className?: string; label?: string;
}) {
  return <a className={className ?? 'question-link'} href={'#/sec-' + section.replace('.', '-') + '#q-' + id}
    aria-label={label} aria-haspopup="dialog" title={'查看思考题 ' + id + ' 详解'}
    onClick={event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      openQuestion(id);
    }}>{children}</a>;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useRoute(): Route {
  return React.useSyncExternalStore(subscribe, () => current, () => current);
}

export function navigate(path: string, anchor?: string) {
  if (anchor?.startsWith('q-')) {
    openQuestion(anchor.slice(2));
    return;
  }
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
