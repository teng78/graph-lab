import React from 'react';
import { chapters, sectionById } from '../content';
import { navigate, useRoute } from './Router';
import { SectionView } from './SectionView';
import { RailPanel } from './RailPanel';
import { ProgressBoard } from './ProgressBoard';
import { CardsPage } from './CardsPage';
import { WrongBookPage } from './WrongBookPage';
import { ExamPage } from './ExamPage';
import { BackupPanel } from './BackupPanel';
import { KnowledgeMap } from './KnowledgeMap';
import { ErrataPage } from './ErrataPage';
import { KeyboardHelp, useKeyboardShortcuts } from './KeyboardHelp';
import { useProgress } from '../store/progress';
import { Icon, type IconName } from './Icon';
import { SearchBox } from './SearchPanel';
import { CourseSwitch } from './CourseSwitch';
import { QuestionBank, QuestionReader } from './Thinking';
import { sectionIdFor } from '../content/guides';
import { withRelations } from '../content/study';
const Algebra = React.lazy(() => import('../algebra/Course'));
const graphLogo = new URL('../../graph.svg', import.meta.url).href;

const THEME_LABEL = { light: '浅色', dark: '深色', auto: '跟随系统' } as const;

/** 工具页：不属于任何小节，路径就是它们的 id */
const TOOLS: { id: string; label: string; Comp: React.ComponentType }[] = [
  { id: 'progress', label: '进度表', Comp: ProgressBoard },
  { id: 'cards', label: '复习卡', Comp: CardsPage },
  { id: 'wrong', label: '错题本', Comp: WrongBookPage },
  { id: 'exam', label: '模拟卷', Comp: ExamPage },
  { id: 'thinking', label: '思考题详解', Comp: QuestionBank },
  { id: 'map', label: '知识关系图', Comp: KnowledgeMap },
  { id: 'errata', label: '勘误表', Comp: ErrataPage },
  { id: 'backup', label: '备份', Comp: BackupPanel },
  { id: 'keys', label: '快捷键', Comp: KeyboardHelp },
];

export function App() {
  const { path } = useRoute();
  if (path === 'algebra' || path.startsWith('algebra/')) {
    return <React.Suspense fallback={<p className="loading" role="status">正在打开抽象代数…</p>}><Algebra /></React.Suspense>;
  }
  return <GraphCourse />;
}

function GraphCourse() {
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

  const hydrated = useProgress((s) => s.hydrated);
  const narrow = useSmallScreen(899);
  const overlayRail = useSmallScreen(1159);
  const [drawer, setDrawer] = React.useState<'toc' | 'rail' | null>(null);
  const [expanded, setExpanded] = React.useState<Record<number, boolean>>({});
  const path = route.path || (sectionById.has(lastSection) ? lastSection : 'sec-2-2');
  const section = sectionById.get(path);
  const tool = TOOLS.find((t) => t.id === path);
  const resume = sectionById.has(lastSection) ? lastSection : 'sec-2-2';
  const showToc = narrow ? drawer === 'toc' : !tocCollapsed;
  const showRail = overlayRail ? drawer === 'rail' : !railCollapsed;

  React.useEffect(() => { void hydrate(); }, [hydrate]);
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

  React.useEffect(() => {
    if (!hydrated) return;
    if (!route.path) {
      window.location.replace(`#/${path}`);
      return;
    }
    document.title = `${section?.title ?? tool?.label ?? '未找到页面'} · 图论实验室`;
    setDrawer(null);
    const el = route.anchor ? document.getElementById(route.anchor) : null;
    if (el) el.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [route, hydrated, path, section, tool]);

  React.useEffect(() => {
    if (section) setExpanded((old) => ({ ...old, [section.chapter]: true }));
  }, [section]);

  React.useEffect(() => {
    const nav = document.querySelector('.toc');
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && current) {
      const y = current.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      if (y < 0 || y > nav.clientHeight - 55) nav.scrollTop += y - nav.clientHeight / 2;
    }
  }, [showToc, path, hydrated, expanded]);

  React.useEffect(() => setDrawer(null), [narrow, overlayRail]);

  if (!hydrated) return <p className="loading" role="status">正在读取学习记录…</p>;

  const link = (id: string, label: string, icon: IconName) => (
    <a key={id} href={`#/${id}`} aria-current={path === id ? 'page' : undefined} onClick={() => setDrawer(null)}>
      <Icon name={icon} size={17} />{label}
    </a>
  );
  const tools = TOOLS.map((t) => link(t.id, t.label, t.id as IconName));
  const themeOrder = ['auto', 'light', 'dark'] as const;
  const nextTheme = themeOrder[(themeOrder.indexOf(theme) + 1) % themeOrder.length];
  const toc = (
    <nav className="toc" aria-label="目录">
      <div className="toc-head">
        <h2>课程目录</h2>
        <button className="icon-btn" aria-label="收起目录" title="收起目录"
          onClick={() => narrow ? setDrawer(null) : setLayout({ tocCollapsed: true })}>
          <Icon name={narrow ? 'close' : 'panel'} size={17} />
        </button>
      </div>
      {chapters.map((ch) => {
        const open = expanded[ch.number] ?? ch.number === section?.chapter;
        const exam = ch.number === 11 || ch.number === 12;
        return (
          <div className="chapter" key={ch.number}>
            {ch.number === 11 && <h2>往年卷与附录</h2>}
            <button className={ch.number === section?.chapter ? 'reading' : ''}
              onClick={() => setExpanded((old) => ({ ...old, [ch.number]: !open }))} aria-expanded={open}>
              {ch.number < 11 && <span className="chapter-no">{String(ch.number).padStart(2, '0')}</span>}
              {exam ? (ch.number === 11 ? '2024 秋期末卷' : '2023 秋期末卷') : ch.title}
              <Icon name="arrow" size={15} />
            </button>
            {open && ch.number <= 10 && (
              <div className="chapter-links">
                <a href={'#/' + sectionIdFor(ch.number + '.1') + '#overview'}>导读</a>
                <a href={'#/' + (section?.chapter === ch.number ? section.id : ch.sections[0].id) + '#memory'}>概念速记</a>
                <a href={'#/thinking#chapter-' + ch.number}>思考题</a>
              </div>
            )}
            {open && ch.sections.map((sec) => (
              <a key={sec.id} className="sec" href={`#/${sec.id}`}
                aria-current={sec.id === path ? 'page' : undefined}
                onClick={() => setDrawer(null)}>
                <span>{sec.number}</span> {sec.title}
              </a>
            ))}
          </div>
        );
      })}
      <div className="tools">
        <h2>学习工具</h2>
        {narrow && tools.slice(0, 4)}
        {tools.slice(4)}
        <button aria-pressed={reduceMotion} onClick={() => setLayout({ reduceMotion: !reduceMotion })}>
          <Icon name="motion" size={17} />减少动效 {reduceMotion && <Icon name="check" size={16} />}
        </button>
      </div>
    </nav>
  );
  const rail = section && (
    <aside className="rail" aria-label="本节侧栏">
      {overlayRail && <button className="icon-btn close-rail" onClick={() => setDrawer(null)} aria-label="关闭本节侧栏">
        <Icon name="close" /></button>}
      <RailPanel key={section.id} section={withRelations(section)} />
    </aside>
  );

  return (
    <>
      <header className="topbar no-print">
        {(narrow || tocCollapsed) && (
          <button className="icon-btn" onClick={() => narrow ? setDrawer('toc') : setLayout({ tocCollapsed: false })} aria-label="打开目录">
            <Icon name="menu" size={20} />
          </button>
        )}
        <a className="brand" href={`#/${resume}`} aria-label="Graph Lab · 回到讲义">
          <img src={graphLogo} width="33" height="33" alt="" />
          <span>Graph Lab</span>
        </a>
        <CourseSwitch />
        <SearchBox />
        {!narrow && <nav aria-label="学习工具">{tool && link(resume, '讲义', 'book')}{tools.slice(0, 4)}</nav>}
        <button className="icon-btn theme-btn" title={`当前${THEME_LABEL[theme]}，切换为${THEME_LABEL[nextTheme]}`}
          aria-label={`切换为${THEME_LABEL[nextTheme]}主题`} onClick={() => setTheme(nextTheme)}>
          <Icon name={theme} size={19} />
        </button>
        {section && <button className="icon-btn" aria-label={showRail ? '收起本节侧栏' : '打开本节侧栏'}
          title="本节目录与笔记" onClick={() => overlayRail ? setDrawer('rail') : setLayout({ railCollapsed: !railCollapsed })}>
          <Icon name={overlayRail ? 'list' : 'panel'} size={19} />
        </button>}
      </header>
      <div className="app">
        {!narrow && showToc && toc}
        <main className={section ? 'main' : 'main wide'}>
          {tool ? <tool.Comp /> : section ? <SectionView key={section.id} section={section} /> : (
            <div className="notfound">
              <h1>没有找到这一节</h1>
              <button className="primary" onClick={() => navigate(resume)}>继续上次的阅读</button>
            </div>
          )}
        </main>
        {!overlayRail && showRail && rail}
      </div>
      {drawer && <Drawer side={drawer} close={() => setDrawer(null)}>{drawer === 'rail' ? rail : toc}</Drawer>}
      <QuestionReader />
    </>
  );
}

export function useSmallScreen(max: number) {
  const media = React.useMemo(() => window.matchMedia(`(max-width: ${max}px)`), [max]);
  const [matches, setMatches] = React.useState(media.matches);
  React.useEffect(() => {
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [media]);
  return matches;
}

export function Drawer({ side, close, children }: { side: 'toc' | 'rail'; close: () => void; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog className={`drawer drawer-${side}`} ref={ref} onCancel={close}
      aria-label={side === 'toc' ? '章节导航' : '目录与笔记'}
      onClick={(e) => { if (e.target === ref.current || (e.target as HTMLElement).closest('a')) close(); }}>
      {children}
    </dialog>
  );
}
