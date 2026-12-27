import React from 'react';
import type { Block, ErrataItem, SourceInfo } from '../content/types';
import { RichText, MathBlock, ReadingParagraphs } from './RichText';
import { FigureView } from './FigureView';
import { CardsView, ExerciseView } from './ExerciseView';
import { blockAnchor } from '../content/search';
import { Icon } from './Icon';
import { LabView } from '../labs/LabView';
import { hintId } from '../content/study';
import { questionById } from '../content/thinking';
import { QuestionLink } from './Router';
import { BlockCompanion } from './visuals/VisualLesson';
import { PythonWalk } from './PythonWalk';

function SrcTag({ source }: { source?: SourceInfo }) {
  if (!source) return null;
  const label =
    source.tag === 'textbook'
      ? `教材${source.bookRef ? ` ${source.bookRef}` : ''}${source.page ? ` · 印刷页 ${source.page}` : ''}`
      : source.tag === 'original'
        ? '原创练习'
        : source.tag === 'exam'
          ? `往年卷${source.bookRef ? ` ${source.bookRef}` : ''}`
          : '补充讲解';
  return (
    <span className={`src-tag ${source.tag}`}>
      {label}
      {source.errata ? ' · 已按勘误修正' : ''}
      {source.verified === false ? ' · 未核实' : ''}
    </span>
  );
}

function ErrataList({ items }: { items: ErrataItem[] }) {
  return (
    <div className="table-scroll">
      <table className="data">
      <thead>
        <tr>
          <th>印刷页</th>
          <th>位置</th>
          <th>本次印刷</th>
          <th>扫描件实际</th>
          <th>修正为</th>
          <th>影响</th>
          <th>复核</th>
        </tr>
      </thead>
      <tbody>
        {items.map((it, i) => (
          <tr key={i}>
            <td className="num">{it.page}</td>
            <td><RichText text={it.location}/></td>
            <td>{it.applicable ? '适用' : '不适用'}</td>
            <td>{it.printed}</td>
            <td>{it.corrected}</td>
            <td><RichText text={it.affects.join('、')}/></td>
            <td>{it.status === 'verified' ? '已核实' : it.status === 'not-applicable' ? '不适用' : '未核实'}</td>
          </tr>
        ))}
      </tbody>
      </table>
    </div>
  );
}

export function BlockView({ block, sectionId, index }: { index: number; block: Block; sectionId: string }) {
  const id = blockAnchor(index);
  switch (block.kind) {
    case 'p':
      return (
        <p id={id} className="reading-paragraph">
          <RichText text={block.text} /> <SrcTag source={block.source} />
        </p>
      );
    case 'heading':
      return block.level === 3 ? (
        <h3 id={block.anchor ?? id}><RichText text={block.text}/></h3>
      ) : (
        <>
          <h4 id={block.anchor ?? id}><RichText text={block.text}/></h4>
          {sectionId === 'appendix-b' && block.text.startsWith('思考题 10.22 ') &&
            <div className="callout warning"><RichText text="本站补充。这里用的是单向推理。可平面图收缩一条边后仍可平面，反过来未必成立。把完全图 $K_5$ 的一条边收缩，忽略重边即得 $K_4$。详见思考题 10.22。"/></div>}
          {sectionId === 'appendix-b' && block.text.startsWith('思考题 10.29 ') &&
            <div className="callout warning"><RichText text="本站补充。交换面内的片段时要保留每个片段的固定点。只有一处可放的先处理，再检查哪些片段因冲突必须一起换面。见思考题 10.29 的逐步说明。"/></div>}
        </>
      );
    case 'list':
      return block.ordered ? (
        <ol id={id}>
          {block.items.map((it, i) => (
              <li key={i} id={sectionId === 'appendix-a' ? hintId(it) : undefined}>
              <RichText text={it} />
            </li>
          ))}
        </ol>
      ) : (
        <ul id={id}>
          {block.items.map((it, i) => (
              <li key={i} id={sectionId === 'appendix-a' ? hintId(it) : undefined}>
              <RichText text={it} />
            </li>
          ))}
        </ul>
      );
    case 'definition':
      return (
        <div className="box definition" id={block.id}>
          <div className="label">
            <RichText text={block.label} />
            <SrcTag source={block.source} />
          </div>
          <ReadingParagraphs text={block.text} />
          <BlockCompanion id={block.id} sectionId={sectionId}/>
          {block.counterexample && (
            <div className="callout warning" style={{ margin: '10px 0 0' }}>
              <div className="title">容易混淆的反例</div>
              <ReadingParagraphs text={block.counterexample} />
            </div>
          )}
        </div>
      );
    case 'theorem':
      return (
        <div className="box theorem" id={block.id}>
          <div className="label">
            <RichText text={block.label} />
            {block.logicalForm && <span className="src-tag">{block.logicalForm}条件</span>}
            <SrcTag source={block.source} />
          </div>
          <div className="sub">问题</div>
          <ReadingParagraphs text={block.problem} />
          <div className="sub">陈述</div>
          <ReadingParagraphs text={block.statement} />
          {block.figure && (
            <FigureView spec={block.figure.graph} marks={block.figure.marks} caption={block.figure.caption} height={280} />
          )}
          <div className="sub">关键思路</div>
          <ReadingParagraphs text={block.idea} />
          <BlockCompanion id={block.id} sectionId={sectionId}/>
          {block.proof && block.proof.length > 0 && (
            <details className="fold">
              <summary>分步证明</summary>
              <ol>
                {block.proof.map((s, i) => (
                  <li key={i}>
                    <RichText text={s.text} />
                    {s.basis && (
                      <div className="hint" style={{ fontSize: 13 }}>
                        依据：<RichText text={s.basis} />
                      </div>
                    )}
                    {s.highlight && (
                      <div className="hint" style={{ fontSize: 13 }}>
                        （此步可在图中高亮：见下方示意图）
                      </div>
                    )}
                  </li>
                ))}
              </ol>
              {block.proofSource && <SrcTag source={block.proofSource} />}
            </details>
          )}
          {block.necessity && (
            <div className="callout warning" style={{ margin: '10px 0 0' }}>
              <div className="title">为什么需要这个条件？</div>
              <ReadingParagraphs text={block.necessity} />
            </div>
          )}
        </div>
      );
    case 'algorithm':
      return (
        <div className="box algorithm" id={block.id}>
          <div className="label">
            <RichText text={block.label} />
            <SrcTag source={block.source} />
          </div>
          <div className="sub">输入</div>
          <ReadingParagraphs text={block.input} />
          <div className="sub">输出</div>
          <ReadingParagraphs text={block.output} />
          <div className="sub">前提</div>
          <ul>
            {block.preconditions.map((p, i) => (
              <li key={i}>
                <RichText text={p} />
              </li>
            ))}
          </ul>
          {block.invariant && (
            <>
              <div className="sub">关键不变量</div>
              <ReadingParagraphs text={block.invariant} />
            </>
          )}
          <BlockCompanion id={block.id} sectionId={sectionId} algorithm/>
          <PythonWalk id={block.id} source={block.python} sectionId={sectionId}/>
          <div className="sub">伪代码</div>
          <pre className="code">
            {block.pseudocode.map((line, i) => (
              <div className="ln" key={i}>
                <span className="no">{i + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </pre>
          <div className="sub">正确性</div>
          <ReadingParagraphs text={block.correctness} />
          <div className="sub">复杂度与存储</div>
          <p className="reading-paragraph">
            <RichText text={block.complexity} /> · <RichText text={block.storage} />
          </p>
          <details className="fold">
            <summary>Python 参考实现</summary>
            <pre className="code">
              <div className="ln">
                <span>{block.python}</span>
              </div>
            </pre>
          </details>
        </div>
      );
    case 'example':
      return (
        <div className="box example" id={block.id}>
          <div className="label">
            <RichText text={block.label ?? '例'} />
            <SrcTag source={block.source} />
          </div>
          <ReadingParagraphs text={block.text} />
          {block.graph && <FigureView spec={block.graph} marks={block.marks} height={300} />}
        </div>
      );
    case 'figure':
      return (
        <div id={block.id}>
          <FigureView spec={block.graph} marks={block.marks} caption={block.caption} />
          {block.note && (
            <div className="hint reading-paragraph" style={{ fontSize: 13 }}>
              <RichText text={block.note} />
            </div>
          )}
        </div>
      );
    case 'formula':
      return (
        <div id={id}>
          <MathBlock tex={block.tex} />
          {block.label && (
            <div className="hint" style={{ textAlign: 'right', fontSize: 13 }}>
              <RichText text={block.label} />
            </div>
          )}
        </div>
      );
    case 'table':
      return (
        <div id={id}>
          <div className="sub" style={{ fontFamily: 'var(--font-ui)', fontSize: 13, color: 'var(--ink-3)' }}>
            {block.caption && <RichText text={block.caption}/>} <SrcTag source={block.source} />
          </div>
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i}>
                      <RichText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j}>
                        {j === 0 && block.headers[0] === '思考题' && questionById.has(c)
                          ? <QuestionLink id={c} section={questionById.get(c)!.section}>{c} 详解</QuestionLink>
                          : <RichText text={c} />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case 'callout':
      return (
        <div id={id} className={`callout ${block.tone}`}>
          <div className="title">{index === 0 && <Icon name="tip" size={20}/>}<RichText text={block.title}/></div>
          {block.text && <ReadingParagraphs text={block.text} />}
          {block.items?.length ? (
            <ul>
              {block.items.map((it, i) => (
                <li key={i}>
                  <RichText text={it} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      );
    case 'errata':
      return (
        <details id={id} className="fold">
          <summary>本节勘误核对（{block.items.length} 条）</summary>
          <ErrataList items={block.items} />
        </details>
      );
    case 'lab':
      return <LabView spec={block.lab} sectionId={sectionId} />;
    case 'exercise':
      return <ExerciseView ex={block.exercise} sectionId={sectionId} />;
    case 'cards':
      return <CardsView cards={block.cards} sectionId={sectionId} />;
    case 'cheatsheet':
      return (
        <div id={id} className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>要点</th>
                <th>判断条件</th>
                <th>算法</th>
                <th>复杂度</th>
                <th>易错处</th>
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i}>
                  <td>
                    <RichText text={r.item} />
                  </td>
                  <td>
                    <RichText text={r.condition} />
                  </td>
                  <td>{r.algorithm ?? '—'}</td>
                  <td>{r.complexity ?? '—'}</td>
                  <td>
                    <RichText text={r.pitfall} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return null;
  }
}
