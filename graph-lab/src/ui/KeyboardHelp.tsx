// 键盘快捷键：全局 hook（由 App 挂载时调用）+ 快捷键说明面板（路由 #/keys）。
// 上下节按 src/content 里 sections 的顺序计算；在输入框内、按住 Ctrl/Meta/Alt 时一律不触发。
import React from 'react';
import { sections, sectionById } from '../content';
import { navigate, useRoute } from './Router';
import { useProgress } from '../store/progress';
import '../styles/tools.css';

/** 快捷键跳转的路由名。主会话接线时如果用了别的名字，可以在这里改，或给 useKeyboardShortcuts 传 routes。 */
export interface ShortcutRoutes {
  progress: string;
  cards: string;
  wrong: string;
  exam: string;
  backup: string;
  map: string;
  keys: string;
}

export const DEFAULT_SHORTCUT_ROUTES: ShortcutRoutes = {
  progress: 'progress',
  cards: 'cards',
  wrong: 'wrong',
  exam: 'exam',
  backup: 'backup',
  map: 'map',
  keys: 'keys',
};

export interface ShortcutDef {
  keys: string[];
  group: '导航' | '工具' | '面板';
  action: string;
  desc: string;
}

export const SHORTCUTS: ShortcutDef[] = [
  { keys: ['/'], group: '导航', action: '聚焦搜索框', desc: '把光标放进顶部搜索框，直接输入术语、定理、算法或题号。' },
  { keys: ['j', ']'], group: '导航', action: '下一节', desc: '按全书顺序跳到下一小节；已经在最后一节时不动。' },
  { keys: ['k', '['], group: '导航', action: '上一节', desc: '按全书顺序回到上一小节；已经在第一节时不动。' },
  { keys: ['p'], group: '工具', action: '进度表', desc: '打开学习进度表。' },
  { keys: ['c'], group: '工具', action: '复习卡', desc: '打开复习卡页。' },
  { keys: ['w'], group: '工具', action: '错题本', desc: '打开错题本。' },
  { keys: ['e'], group: '工具', action: '模拟卷', desc: '打开模拟卷。' },
  { keys: ['b'], group: '工具', action: '备份', desc: '打开备份与恢复页（导出 / 导入 / 清空）。' },
  { keys: ['m'], group: '工具', action: '知识关系图', desc: '打开全站小节的知识关系图。' },
  { keys: ['?'], group: '面板', action: '快捷键面板', desc: '打开本页，查看全部快捷键。' },
  { keys: ['Esc'], group: '面板', action: '关闭面板', desc: '关闭快捷键面板，回到上次阅读的小节。' },
];

const GROUPS: ShortcutDef['group'][] = ['导航', '工具', '面板'];

/** 目标在输入控件或可编辑区域内时不触发任何快捷键。 */
function isEditable(target: EventTarget | null): boolean {
  if (typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return !!target.closest('[contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]');
}

function focusSearch(): void {
  const el = document.querySelector<HTMLInputElement>('input[type="search"], input[aria-label="搜索"]');
  if (!el) return;
  el.focus();
  try {
    el.select();
  } catch {
    /* 某些输入框不支持 select，忽略 */
  }
}

/** 相对当前小节前后移动一节；返回 null 表示不需要跳转。 */
function stepSection(path: string, dir: 1 | -1): string | null {
  if (!sections.length) return null;
  const state = useProgress.getState();
  const currentId = sectionById.has(path) ? path : sectionById.has(state.lastSection) ? state.lastSection : '';
  const i = sections.findIndex((s) => s.id === currentId);
  if (i < 0) return sections[0].id;
  const next = sections[i + dir];
  return next ? next.id : null;
}

export function useKeyboardShortcuts(options?: { routes?: Partial<ShortcutRoutes> }): void {
  const route = useRoute();
  const pathRef = React.useRef(route.path);
  const routesRef = React.useRef<ShortcutRoutes>({ ...DEFAULT_SHORTCUT_ROUTES, ...options?.routes });

  React.useEffect(() => {
    pathRef.current = route.path;
    routesRef.current = { ...DEFAULT_SHORTCUT_ROUTES, ...options?.routes };
  });

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditable(e.target)) return;

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const routes = routesRef.current;
      const path = pathRef.current;
      const go = (target: string) => {
        if (!target) return;
        e.preventDefault();
        navigate(target);
      };

      switch (key) {
        case '/':
          e.preventDefault();
          focusSearch();
          return;
        case 'j':
        case ']': {
          const target = stepSection(path, 1);
          if (target) go(target);
          return;
        }
        case 'k':
        case '[': {
          const target = stepSection(path, -1);
          if (target) go(target);
          return;
        }
        case 'p':
          return go(routes.progress);
        case 'c':
          return go(routes.cards);
        case 'w':
          return go(routes.wrong);
        case 'e':
          return go(routes.exam);
        case 'b':
          return go(routes.backup);
        case 'm':
          return go(routes.map);
        case '?':
          return go(routes.keys);
        case 'Escape':
          if (path === routes.keys) {
            const state = useProgress.getState();
            go(sectionById.has(state.lastSection) ? state.lastSection : sections[0]?.id ?? '');
          }
          return;
        default:
          return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}

export function KeyboardHelp() {
  const lastSection = useProgress((s) => s.lastSection);
  const backTarget = sectionById.has(lastSection) ? lastSection : sections[0]?.id ?? '';

  return (
    <div className="tool-page keys-page">
      <header className="section-head">
        <div className="eyebrow">快捷键 · 全局可用</div>
        <h1>键盘快捷键</h1>
        <div className="meta">
          在讲义页任意位置按键即可跳转。光标在输入框里（搜索、笔记、粘贴框等），或按住 Ctrl / ⌘ / Alt 时不会触发。
        </div>
      </header>

      <div className="tool-actions no-print">
        <button className="primary" onClick={() => navigate(backTarget)}>
          回到讲义（Esc）
        </button>
      </div>

      {GROUPS.map((group) => (
        <section className="tool-card" key={group}>
          <h2>{group}</h2>
          <div className="table-scroll">
            <table className="data keys-table">
              <thead>
                <tr>
                  <th>按键</th>
                  <th>作用</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                {SHORTCUTS.filter((s) => s.group === group).map((s) => (
                  <tr key={s.action}>
                    <td className="keys-cell">
                      {s.keys.map((k) => (
                        <kbd key={k}>{k}</kbd>
                      ))}
                    </td>
                    <td className="keys-action">{s.action}</td>
                    <td>{s.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <p className="hint">
        「上一节 / 下一节」按全书小节顺序计算（当前共 {sections.length} 节）；当前页面不是小节时，以上次阅读位置为准。
        快捷键对应的页面路由：进度表 <code>#/{DEFAULT_SHORTCUT_ROUTES.progress}</code>、复习卡{' '}
        <code>#/{DEFAULT_SHORTCUT_ROUTES.cards}</code>、错题本 <code>#/{DEFAULT_SHORTCUT_ROUTES.wrong}</code>、模拟卷{' '}
        <code>#/{DEFAULT_SHORTCUT_ROUTES.exam}</code>、备份 <code>#/{DEFAULT_SHORTCUT_ROUTES.backup}</code>、知识关系图{' '}
        <code>#/{DEFAULT_SHORTCUT_ROUTES.map}</code>、本面板 <code>#/{DEFAULT_SHORTCUT_ROUTES.keys}</code>。
      </p>
    </div>
  );
}
