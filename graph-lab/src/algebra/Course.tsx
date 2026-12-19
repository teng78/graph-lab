import React, { useEffect, useState } from 'react';
import { Drawer, useSmallScreen } from '../ui/App';
import { CourseSwitch } from '../ui/CourseSwitch';
import { navigate, useRoute } from '../ui/Router';
import { Icon, type IconName } from '../ui/Icon';
import { lessonLinks, Tools, Search } from './Tools';
import { chapterNames, chapterOf, labId, lessons, lookup, qid, url, weekOf, weeks } from './catalog';
import { loadRecords, useTJ } from './store';
import { label, LessonView } from './LessonView';
import type { Lesson } from './types';
import './course.css';

const logo = new URL('../../graph.svg', import.meta.url).href;
const links: [string, string, IconName][] = [
  ['progress', '进度表', 'progress'],
  ['cards', '复习卡', 'cards'],
  ['wrong', '错题本', 'wrong'],
  ['exercises', '习题索引', 'exercise'],
  ['map', '知识关系', 'map'],
  ['backup', '备份', 'backup'],
  ['sources', '教材与许可', 'book'],
];

function Rail({ lesson: l }: { lesson: Lesson }) {
  const { data, update } = useTJ();
  const anchors = [
    ['guess', '先猜一猜'],
    ['tips', '考点速览'],
    ['definitions', '定义与记号'],
    ['proof', '定理与证明'],
    ['example', '完整例题'],
    ['method', '算法与 Python'],
    ['quiz', '原创自测'],
    ['cards', '复习卡'],
    ['source', '教材定位'],
  ];
  anchors.splice(l.id === '6.1' ? 1 : 6, 0, [labId(l.id), '互动实验']);
  const [active, set] = useState('guess');
  useEffect(() => {
    const ids = anchors.map(([id]) => document.getElementById(id)!);
    const read = () => set(ids.filter((el) => el?.getBoundingClientRect().top < 145).at(-1)?.id ?? 'guess');
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, [l]);
  const attempts = l.questions.map((_, i) => data.answers[qid(l.id, i)]).filter(Boolean);
  return (
    <div className="rail-inner">
      <nav className="outline rail-block">
        <div className="rail-title">本节目录</div>
        {anchors.map(([key, v]) => (
          <a key={key} href={url(l.id, key)} className={active === key ? 'reading' : ''}>
            {key === labId(l.id) && <Icon name="lab" size={15} />}
            {v}
          </a>
        ))}
      </nav>
      <div className="rail-block">
        <div className="rail-title">本节进度</div>已答 {attempts.length} 题 · 通过{' '}
        {attempts.filter((a) => a.correct).length} 题
        <div>
          <a href={url('wrong', l.id)}>
            查看本节错题（
            {data.wrong.filter((m) => m.question.startsWith('question-' + l.id + '-') && !m.resolved).length}）
          </a>
        </div>
      </div>
      <div className="rail-block">
        <div className="rail-title">我的笔记</div>
        <textarea
          className="rail-note"
          rows={4}
          aria-label="我的笔记"
          placeholder="写下疑问或易错点，自动保存在此浏览器。"
          value={data.notes[l.id] ?? ''}
          onChange={(e) => update({ notes: { ...data.notes, [l.id]: e.target.value } })}
        />
      </div>
      <div className="rail-block">
        <div className="rail-title">知识关系</div>
        {lessonLinks(l)}
      </div>
    </div>
  );
}

export default function Course() {
  const route = useRoute();
  const path = route.path.slice('algebra'.length).replace(/^\//, '');
  const l = lookup.get(path);
  const { data, ready, update, error } = useTJ();
  const narrow = useSmallScreen(899),
    overlay = useSmallScreen(1159);
  const [drawer, open] = useState<null | 'toc' | 'rail'>(null);
  const [expanded, expand] = useState<Record<string, boolean>>({});
  const week = weekOf(path);
  const showToc = narrow ? drawer === 'toc' : data.toc;
  const showRail = overlay ? drawer === 'rail' : data.rail;
  const title =
    l?.title ?? links.find(([k]) => k === path)?.[1] ?? (path.startsWith('review/') ? '课次复习' : '课程目录');
  useEffect(() => {
    void loadRecords();
  }, []);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme:dark)');
    const apply = () =>
      (document.documentElement.dataset.theme =
        data.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : data.theme);
    apply();
    document.documentElement.dataset.reduceMotion = data.reduceMotion ? '1' : '0';
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [data.theme, data.reduceMotion]);
  useEffect(() => {
    open(null);
  }, [narrow, overlay]);
  useEffect(() => {
    if (!ready) return;
    open(null);
    document.title = title + ' · 抽象代数';
    if (l) {
      expand((old) => ({ ...old, [week.id]: true, [chapterOf(path)]: true }));
      const anchor = route.anchor ?? '';
      if (data.last !== path || data.anchor !== anchor) update({ last: path, anchor });
    }
    const frame = requestAnimationFrame(() => {
      const el = route.anchor ? document.getElementById(route.anchor) : null;
      if (el) el.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [route, ready]);
  useEffect(() => {
    const nav = document.querySelector('.toc');
    const item = nav?.querySelector('[aria-current=page]');
    if (nav && item) {
      const y = item.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      if (y < 0 || y > nav.clientHeight - 55) nav.scrollTop += y - nav.clientHeight / 2;
    }
  }, [showToc, path, ready, expanded]);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (e.target as HTMLElement).closest('input,textarea,select,[contenteditable]') ||
        drawer
      )
        return;
      if (e.key === '/') {
        e.preventDefault();
        document.querySelector<HTMLInputElement>('.tj-search input')?.focus();
        return;
      }
      const shortcuts: Record<string, string> = { p: 'progress', c: 'cards', w: 'wrong', m: 'map', b: 'backup' };
      const step = ['j', ']'].includes(e.key) ? 1 : ['k', '['].includes(e.key) ? -1 : 0;
      const link = step && l ? lessons[lessons.indexOf(l) + step]?.id : shortcuts[e.key];
      if (link) navigate('algebra/' + link);
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [l, drawer]);
  if (!ready)
    return (
      <p className="loading" role="status">
        正在读取抽象代数记录…
      </p>
    );
  const theme = data.theme === 'auto' ? 'light' : data.theme === 'light' ? 'dark' : 'auto';
  const tools = links.map(([k, v, icon]) => (
    <a key={k} aria-current={path === k ? 'page' : undefined} href={url(k)}>
      <Icon name={icon} size={17} />
      {v}
    </a>
  ));
  const group = (id: string, text: string, current: boolean, children: React.ReactNode, sub = false) => {
    const shown = expanded[id] ?? current;
    return (
      <div className={'chapter ' + (sub ? 'tj-chapter' : 'tj-week')} key={id}>
        <button
          className={current ? 'reading' : ''}
          aria-expanded={shown}
          onClick={() => expand((old) => ({ ...old, [id]: !shown }))}
        >
          <span className="chapter-no">{id}</span>
          {text}
          <Icon name="arrow" size={15} />
        </button>
        {shown && children}
      </div>
    );
  };
  const toc = (
    <nav className="toc tj-toc" aria-label="目录">
      <div className="toc-head">
        <h2>
          <a href={url()}>抽象代数 · 课程目录</a>
        </h2>
        <button
          className="icon-btn"
          aria-label="收起目录"
          onClick={() => (narrow ? open(null) : update({ toc: false }))}
        >
          <Icon name={narrow ? 'close' : 'panel'} />
        </button>
      </div>
      {weeks.map((w) =>
        group(
          w.id,
          w.title,
          week === w || path === 'review/' + w.id || (!path && w === weeks[0]),
          <>
            {w.chapters.map((c) =>
              group(
                String(c),
                chapterNames[c],
                chapterOf(path) === c,
                lessons
                  .filter((x) => chapterOf(x.id) === c)
                  .map((x) => (
                    <a
                      key={x.id}
                      className="sec"
                      href={url(x.id)}
                      aria-current={path === x.id ? 'page' : undefined}
                    >
                      <span>{x.id}</span>
                      {x.title}
                      {data.completed.includes(x.id) && <Icon name="check" size={14} />}
                    </a>
                  )),
                true,
              ),
            )}
            <a
              className="sec"
              href={url('review/' + w.id)}
              aria-current={path === 'review/' + w.id ? 'page' : undefined}
            >
              {w.id} 课次复习
            </a>
          </>,
        ),
      )}
      <div className="tools">
        <h2>学习工具</h2>
        {narrow ? tools : tools.slice(4)}
        <button aria-pressed={data.reduceMotion} onClick={() => update({ reduceMotion: !data.reduceMotion })}>
          <Icon name="motion" size={17} />
          减少动效 {data.reduceMotion && '✓'}
        </button>
      </div>
    </nav>
  );
  const rail = l && (
    <aside className="rail" aria-label="本节侧栏">
      {overlay && (
        <button className="icon-btn close-rail" aria-label="关闭本节侧栏" onClick={() => open(null)}>
          <Icon name="close" />
        </button>
      )}
      <Rail key={l.id} lesson={l} />
    </aside>
  );
  return (
    <>
      <header className="topbar no-print">
        {(narrow || !showToc) && (
          <button
            className="icon-btn"
            aria-label="打开目录"
            onClick={() => (narrow ? open('toc') : update({ toc: true }))}
          >
            <Icon name="menu" />
          </button>
        )}
        <a className="brand" href={url()} aria-label="抽象代数首页">
          <img width="33" height="33" src={logo} alt="" />
          <span>Graph Lab</span>
        </a>
        <CourseSwitch algebra />
        <Search key={route.path} />
        {!narrow && <nav aria-label="学习工具">{tools.slice(0, 4)}</nav>}
        <button
          className="icon-btn"
          aria-label={'切换为' + { light: '浅色', dark: '深色', auto: '跟随系统' }[theme] + '主题'}
          onClick={() => update({ theme })}
        >
          <Icon name={data.theme} />
        </button>
        {l && (
          <button
            className="icon-btn"
            aria-label={showRail ? '收起本节侧栏' : '打开本节侧栏'}
            onClick={() => (overlay ? open('rail') : update({ rail: !data.rail }))}
          >
            <Icon name={overlay ? 'list' : 'panel'} />
          </button>
        )}
      </header>
      <div className="app tj">
        <>{!narrow && showToc && toc}</>
        <main className={l ? 'main' : 'main wide'}>
          {error && <p role="alert">浏览器存储不可用，请及时导出备份。</p>}
          {l ? (
            <LessonView lesson={l} key={path} />
          ) : (
            <Tools key={path} path={path} filter={route.anchor ?? ''} title={title} />
          )}
        </main>
        {!overlay && showRail && rail}
      </div>
      {drawer && (
        <Drawer side={drawer} close={() => open(null)}>
          {drawer === 'rail' ? rail : toc}
        </Drawer>
      )}
    </>
  );
}
