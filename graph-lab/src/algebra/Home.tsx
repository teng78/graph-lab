import { Icon } from '../ui/Icon';
import { labId, lessons, url, weeks, weekOf } from './catalog';
import { useTJ } from './store';
import { label } from './LessonView';

const features = [
  ['4.2', '单位根的乘法'],
  ['6.1', '左右陪集'],
  ['8.4', '伴随式译码'],
  ['12.1', '矩阵变换'],
];
function Figure({ week }: { week: number }) {
  const point = (j: number) => [40 + 28 * Math.cos((j * Math.PI) / 4), 36 - 28 * Math.sin((j * Math.PI) / 4)];
  return (
    <svg
      aria-hidden="true"
      width="80"
      height="72"
      viewBox="0 0 80 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {week === 0 && (
        <>
          <circle cx="40" cy="36" r="28" stroke="var(--rule)" />
          <path d="M4 36H76 M40 2V70" stroke="var(--rule)" />
          <polygon points={[0, 3, 6, 1, 4, 7, 2, 5].map((i) => point(i).join(',')).join(' ')} strokeOpacity=".65" />
          {Array.from({ length: 8 }, (_, j) => (
            <circle
              key={j}
              cx={point(j)[0]}
              cy={point(j)[1]}
              r="3"
              stroke="none"
              fill={j === 0 ? 'var(--plum)' : 'currentColor'}
            />
          ))}
        </>
      )}
      {week === 1 &&
        [0, 1, 2].map((j) => (
          <g key={j} stroke={['var(--plum)', 'currentColor', 'var(--amber)'][j]}>
            <path
              d={
                'M' +
                (16 + j * 24) +
                ' 15 C' +
                (16 + j * 24) +
                ' 39 ' +
                (16 + ((j + 1) % 3) * 24) +
                ' 33 ' +
                (16 + ((j + 1) % 3) * 24) +
                ' 57'
              }
            />
            <circle cx={16 + j * 24} cy="12" r="4" fill="var(--paper)" />
            <circle cx={16 + ((j + 1) % 3) * 24} cy="60" r="4" fill="var(--paper)" />
          </g>
        ))}
      {week === 2 &&
        ['111', '101', '111'].map((row, i) => (
          <g key={i}>
            {[...row].map((v, j) => (
              <g key={j} transform={'translate(' + (j * 22 + 10) + ',' + (i * 22 + 5) + ')'}>
                <rect
                  width="17"
                  height="17"
                  rx="4"
                  stroke="none"
                  fill={v === '1' ? 'var(--selected)' : 'var(--amber-soft)'}
                />
                <text
                  x="8.5"
                  y="13"
                  fontSize="13"
                  textAnchor="middle"
                  stroke="none"
                  fill={v === '1' ? 'currentColor' : 'var(--amber)'}
                >
                  {v}
                </text>
              </g>
            ))}
          </g>
        ))}
      {week === 3 && (
        <>
          <path d="M2 59H78M12 69V3" stroke="var(--ink-3)" strokeWidth="1" />
          <path d="M12 59V17H54V59" stroke="var(--plum)" strokeDasharray="3 3" />
          <path d="M12 59L32 17H74L54 59Z" fill="var(--selected)" fillOpacity=".6" />
          <circle cx="32" cy="17" r="3" fill="currentColor" />
          <circle cx="54" cy="59" r="3" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function Home() {
  const { data } = useTJ();
  return (
    <div className="tool-page tj-home">
      <header className="section-head">
        <h1>抽象代数</h1>
        <div className="meta">
          Thomas W. Judson <span>Abstract Algebra: Theory and Applications</span>
        </div>
      </header>
      <div className="tj-resume">
        <a className="tj-start" href={url(data.last || '3.1', data.anchor)}>
          {data.last ? '继续学习 ' + label(data.last) : '开始学习 3.1'} →
        </a>
        <nav aria-label="本课复习">
          <a href={url('cards')}>
            <Icon name="cards" />
            复习卡
          </a>
          <a href={url('wrong')}>
            <Icon name="wrong" />
            待复习错题 {data.wrong.filter((m) => !m.resolved).length}
          </a>
          <a href={url('progress')}>
            <Icon name="progress" />
            已完成 {data.completed.length} / {lessons.length} 节
          </a>
        </nav>
      </div>
      <div className="tj-grid">
        {weeks.map((w, i) => {
          const entries = lessons.filter((l) => weekOf(l.id) === w);
          const [demo, title] = features[i];
          const link = url(demo, labId(demo));
          return (
            <section key={w.id} className="tool-card">
              <div className="tj-weekhead">
                <div>
                  <small>
                    {w.id}　·　{w.dates}
                  </small>
                  <h2>{w.title}</h2>
                </div>
                <a href={link} aria-label={'打开实验 ' + title}>
                  <Figure week={i} />
                </a>
              </div>
              <div className="tj-entries">
                {entries.map((l) => (
                  <a key={l.id} href={url(l.id)} aria-label={label(l.id)}>
                    <span>{l.id}</span> {l.title}
                    {data.completed.includes(l.id) && <Icon name="check" size={16} />}
                  </a>
                ))}
              </div>
              <footer>
                <a href={link}>
                  <Icon name="lab" size={16} />
                  {title}
                </a>
                <a href={url('review/' + w.id)}>课次复习 →</a>
              </footer>
            </section>
          );
        })}
      </div>
    </div>
  );
}
