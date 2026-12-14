import React from 'react';
import { chapters, sectionById } from '../content';
import { buildIndex, searchIndex } from '../content/search';
import { navigate, useRoute } from './Router';
import { SectionView } from './SectionView';
import { RailPanel } from './RailPanel';
import { SearchPanel } from './SearchPanel';
import { ProgressBoard } from './ProgressBoard';
import { CardsPage } from './CardsPage';
import { WrongBookPage } from './WrongBookPage';
import { ExamPage } from './ExamPage';
import { BackupPanel } from './BackupPanel';
import { KnowledgeMap } from './KnowledgeMap';
import { ErrataPage } from './ErrataPage';
import { KeyboardHelp, useKeyboardShortcuts } from './KeyboardHelp';
import { useProgress } from '../store/progress';

const THEME_LABEL = { light: '浅色', dark: '深色', auto: '跟随系统' } as const;

/** 工具页：不属于任何小节，路径就是它们的 id */
const TOOLS: { id: string; label: string; Comp: React.ComponentType }[] = [
  { id: 'progress', label: '进度表', Comp: ProgressBoard },
  { id: 'cards', label: '复习卡', Comp: CardsPage },
  { id: 'wrong', label: '错题本', Comp: WrongBookPage },
  { id: 'exam', label: '模拟卷', Comp: ExamPage },
  { id: 'map', label: '知识关系图', Comp: KnowledgeMap },
  { id: 'errata', label: '勘误表', Comp: ErrataPage },
  { id: 'backup', label: '备份', Comp: BackupPanel },
  { id: 'keys', label: '快捷键', Comp: KeyboardHelp },
];

export function App() {
  const route = useRoute();
  useKeyboardShortcuts();
  const theme = useProgress((s) => s.theme);
  const setTheme = useProgress((s) => s.setTheme);
  const tocCollapsed = useProgress((s) => s.tocCollapsed);
  const railCollapsed = useProgress((s) => s.railCollapsed);
  const reduceMotion = useProgress((s) => s.reduceMotion);
  const setLayout = useProgress((s) => s.setLayout);
  const lastSection = useProgress((s) => s.lastSection);
  const hydrate = useProgress((s) => s.hydrate);

  const [query, setQuery] = React.useState('');
  const [tocOpen, setTocOpen] = React.useState(false);
  const [openChapters, setOpenChapters] = React.useState<Record<number, boolean>>({});

  React.useEffect(() => {
    void hydrate();
  }, [hydrate]);

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'auto' && mq.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  React.useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduceMotion ? '1' : '0';
  }, [reduceMotion]);

  const index = React.useMemo(() => buildIndex(chapters), []);

  const path = route.path || lastSection || 'sec-2-2';
  const section = sectionById.get(path);
  const tool = TOOLS.find((t) => t.id === path);
  const isBoard = path === 'progress';

  React.useEffect(() => {
    if (!route.path && section) navigate(section.id);
  }, [route.path, section]);

  React.useEffect(() => {
    if (route.anchor) {
      const el = document.getElementById(route.anchor);
      if (el) el.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [route.path, route.anchor]);

  const hits = React.useMemo(() => (query.trim() ? searchIndex(index, query) : []), [index, query]);

  const toggleChapter = (n: number) => setOpenChapters((o) => ({ ...o, [n]: !(o[n] ?? n === section?.chapter) }));

  const cycleTheme = () => {
    const order: (typeof theme)[] = ['auto', 'light', 'dark'];
    setTheme(order[(order.indexOf(theme) + 1) % order.length]);
  };

  return (
    <div className="app">
      <nav className={`toc ${tocCollapsed ? 'collapsed' : ''} ${tocOpen ? 'open' : ''}`} aria-label="目录">
        <div className="toc-head">
          {!tocCollapsed && <h2>目录</h2>}
          <button
            className="ghost"
            onClick={() => setLayout({ tocCollapsed: !tocCollapsed })}
            aria-label={tocCollapsed ? '展开目录' : '收起目录'}
          >
            {tocCollapsed ? '»' : '«'}
          </button>
        </div>
        {!tocCollapsed &&
          TOOLS.map((t) => (
            <button
              key={t.id}
              className={`sec ${path === t.id ? 'current' : ''}`}
              onClick={() => {
                navigate(t.id);
                setTocOpen(false);
              }}
            >
              {t.label}
            </button>
          ))}
        {!tocCollapsed &&
          chapters.map((ch) => {
            const open = openChapters[ch.number] ?? ch.number === section?.chapter;
            return (
              <div className="chapter" key={ch.number}>
                <button onClick={() => toggleChapter(ch.number)} aria-expanded={open}>
                  {open ? '▾' : '▸'} 第 {ch.number} 章 {ch.title}
                </button>
                {open &&
                  ch.sections.map((sec) => (
                    <button
                      key={sec.id}
                      className={`sec ${sec.id === path ? 'current' : ''}`}
                      onClick={() => {
                        navigate(sec.id);
                        setTocOpen(false);
                      }}
                    >
                      {sec.number} {sec.title}
                      <span className="pg">{sec.page}</span>
                    </button>
                  ))}
              </div>
            );
          })}
      </nav>

      <main className="main">
        <div className="topbar no-print">
          <button className="ghost mobile-only" onClick={() => setTocOpen((o) => !o)} aria-label="打开目录">
            ☰
          </button>
          <span className="grow" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索术语、定理、算法、题号…"
            aria-label="搜索"
          />
          <button onClick={cycleTheme}>主题：{THEME_LABEL[theme]}</button>
          <button className={isBoard ? 'active' : ''} onClick={() => navigate(isBoard ? lastSection || 'sec-2-2' : 'progress')}>
            {isBoard ? '回到讲义' : '进度表'}
          </button>
          <button
            onClick={() => setLayout({ reduceMotion: !reduceMotion })}
            className={reduceMotion ? 'active' : ''}
          >
            {reduceMotion ? '已减少动效' : '减少动效'}
          </button>
          <button className="rail-toggle" onClick={() => setLayout({ railCollapsed: !railCollapsed })}>
            {railCollapsed ? '打开侧栏' : '收起侧栏'}
          </button>
        </div>

        {query.trim() ? (
          <SearchPanel hits={hits} query={query} onPick={() => setQuery('')} />
        ) : tool ? (
          <tool.Comp />
        ) : section ? (
          <SectionView key={section.id} section={section} />
        ) : (
          <div className="notfound">
            <h2>没有找到这一节</h2>
            <p>路径「{path}」不在当前内容里。</p>
            <button className="primary" onClick={() => navigate(lastSection || 'sec-2-2')}>
              回到上次阅读的位置
            </button>
          </div>
        )}
      </main>

      <aside className={`rail ${railCollapsed ? 'collapsed' : ''}`}>
        {!railCollapsed && section && <RailPanel section={section} />}
      </aside>
    </div>
  );
}
