// 模拟卷页面（路由 #/exam）。
// 首屏：两套固定卷的卡片 + 历史记录；卷面：作答时隐藏答案；交卷后客观题自动判分并给出解析，
// 证明题对照自评要点由用户给分。全部数据来自真实题库与真实作答，不虚构题目与分数。
import React from 'react';
import '../styles/exam.css';
import { chapters } from '../content';
import { EXAM_PAPERS, type ExamPaperDef } from '../content/exams';
import type { Exercise } from '../content/types';
import {
  buildPaper,
  collectPool,
  formatChapterRange,
  gradeObjective,
  isAnswered,
  pendingSelfScores,
  summarizeExam,
  SELF_SCORE_OPTIONS,
  type BuiltPaper,
  type ExamAnswers,
  type ExamQuestion,
  type ObjectiveGrade,
  type SelfScores,
} from '../core/exam';
import { useProgress } from '../store/progress';
import { FigureView } from './FigureView';
import { RichText } from './RichText';

const KIND_LABEL: Record<Exercise['kind'], string> = {
  understand: '理解',
  derive: '推演',
  transfer: '迁移',
  proof: '证明',
};

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

type Phase = 'answer' | 'review' | 'saved';

interface Session {
  def: ExamPaperDef;
  questions: ExamQuestion[];
  shortfall: string[];
  startedAt: number;
}

function fmtTime(t: number): string {
  if (!t) return '—';
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmtDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface QuestionCardProps {
  q: ExamQuestion;
  phase: Phase;
  answer: string[];
  grade?: ObjectiveGrade;
  selfScore?: number;
  onToggleChoice: (q: ExamQuestion, text: string) => void;
  onText: (q: ExamQuestion, value: string) => void;
  onSelfScore: (id: string, value: number) => void;
}

function QuestionCard({ q, phase, answer, grade, selfScore, onToggleChoice, onText, onSelfScore }: QuestionCardProps) {
  const ex = q.exercise;
  const revealed = phase !== 'answer';
  const answered = isAnswered(q, { [q.id]: answer });

  return (
    <section className="exercise exam-q" id={`exam-q-${q.no}`}>
      <div className="head">
        <span className="exam-no">第 {q.no} 题</span>
        <span className="chip">{q.type === 'objective' ? '客观题' : '证明 / 自评题'}</span>
        <span className="chip">
          {KIND_LABEL[ex.kind]} · 难度 {'★'.repeat(ex.level)}
        </span>
        <span className="chip">出处 {q.sectionLabel}</span>
        {q.input === 'choice' && ex.multi && <span className="chip">可多选</span>}
        {revealed && !answered && <span className="chip exam-unanswered">未作答</span>}
      </div>

      <div className="prompt">
        <RichText text={ex.prompt} />
      </div>

      {ex.graph && <FigureView spec={ex.graph} height={300} />}

      {q.input === 'choice' ? (
        <div className="exam-opts">
          {(ex.options ?? []).map((o, i) => {
            const sel = answer.includes(o.text);
            const isRight = !!o.correct;
            return (
              <button
                key={i}
                className={`opt ${sel ? 'sel' : ''} ${revealed && isRight ? 'right' : ''} ${
                  revealed && sel && !isRight ? 'wrong' : ''
                }`}
                onClick={() => onToggleChoice(q, o.text)}
                disabled={revealed}
                aria-pressed={sel}
              >
                <span className="exam-opt-key">{OPTION_KEYS[i] ?? i + 1}.</span>
                <RichText text={o.text} />
                {revealed && (
                  <span className="exam-opt-explain">
                    <RichText text={o.explain} />
                  </span>
                )}
              </button>
            );
          })}
          {ex.multi && <div className="hint">可多选。</div>}
        </div>
      ) : (
        <div className="exam-input">
          <textarea
            rows={q.input === 'essay' ? 5 : 2}
            value={answer.join(' ')}
            onChange={(e) => onText(q, e.target.value)}
            placeholder={
              q.input === 'text' ? '在此输入答案，例如：3 5 或 5-6' : '在此写下你的证明思路（仅自己对照自评要点使用）'
            }
            aria-label={`第 ${q.no} 题作答`}
            readOnly={revealed}
          />
          <div className="exam-print-blank" aria-hidden>
            （作答区）
          </div>
        </div>
      )}

      {revealed && q.type === 'objective' && grade && (
        <div className="exam-answer no-print">
          <div className={`feedback ${grade.correct ? 'ok' : 'bad'}`}>
            <strong>{grade.correct ? '答对' : '答错'}</strong>
            <RichText text={grade.reason} />
          </div>
          {!grade.gradable && (
            <div className="hint">本题无法自动判分，客观题得分按 0 计；请对照参考解答自行核对。</div>
          )}
          <div className="callout intuition">
            <div className="title">参考解答</div>
            <RichText text={ex.solution} />
          </div>
        </div>
      )}

      {revealed && q.type === 'subjective' && (
        <div className="exam-answer no-print">
          <div className="callout intuition">
            <div className="title">参考解答</div>
            <RichText text={ex.solution} />
          </div>
          {ex.selfCheck && ex.selfCheck.length > 0 ? (
            <div className="exam-selfcheck">
              <div className="title">自评要点</div>
              <ul>
                {ex.selfCheck.map((c, i) => (
                  <li key={i}>
                    <RichText text={c} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="hint">本题没有列出自评要点，请对照参考解答自行判断。</div>
          )}
          <div className="exam-selfscore">
            <span className="exam-selfscore-label">自评给分：</span>
            {SELF_SCORE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                className={selfScore === opt.value ? 'active' : ''}
                disabled={phase === 'saved'}
                onClick={() => onSelfScore(q.id, opt.value)}
              >
                {opt.label}
              </button>
            ))}
            <span className="hint">{selfScore === undefined ? '尚未自评' : `已记 ${selfScore} 分`}</span>
          </div>
        </div>
      )}
    </section>
  );
}

export function ExamPage() {
  const exams = useProgress((s) => s.exams);
  const saveExam = useProgress((s) => s.saveExam);

  const pool = React.useMemo(() => collectPool(chapters), []);
  const previews = React.useMemo(
    () => EXAM_PAPERS.map((def) => ({ def, built: buildPaper(def, pool) })),
    [pool],
  );
  const paperTitle = React.useMemo(() => {
    const m = new Map(EXAM_PAPERS.map((p) => [p.id, p.title] as const));
    return (id: string) => m.get(id) ?? id;
  }, []);

  const [session, setSession] = React.useState<Session | null>(null);
  const [answers, setAnswers] = React.useState<ExamAnswers>({});
  const [selfScores, setSelfScores] = React.useState<SelfScores>({});
  const [phase, setPhase] = React.useState<Phase>('answer');
  const [elapsed, setElapsed] = React.useState(0);
  const [showTimer, setShowTimer] = React.useState(true);

  React.useEffect(() => {
    if (!session || phase !== 'answer') return;
    const t = window.setInterval(() => setElapsed(Date.now() - session.startedAt), 1000);
    return () => window.clearInterval(t);
  }, [session, phase]);

  const start = (def: ExamPaperDef) => {
    const built: BuiltPaper = buildPaper(def, pool);
    setSession({ def, questions: [...built], shortfall: built.shortfall, startedAt: Date.now() });
    setAnswers({});
    setSelfScores({});
    setPhase('answer');
    setElapsed(0);
    window.scrollTo(0, 0);
  };

  const backToList = () => {
    setSession(null);
    setPhase('answer');
    window.scrollTo(0, 0);
  };

  const submit = () => {
    if (!session) return;
    setElapsed(Date.now() - session.startedAt);
    setPhase('review');
    window.scrollTo(0, 0);
  };

  const toggleChoice = (q: ExamQuestion, text: string) => {
    if (phase !== 'answer') return;
    setAnswers((prev) => {
      const cur = prev[q.id] ?? [];
      if (q.exercise.multi) {
        const next = cur.includes(text) ? cur.filter((x) => x !== text) : [...cur, text];
        return { ...prev, [q.id]: next };
      }
      return { ...prev, [q.id]: [text] };
    });
  };

  const setText = (q: ExamQuestion, value: string) => {
    if (phase !== 'answer') return;
    setAnswers((prev) => ({ ...prev, [q.id]: value === '' ? [] : [value] }));
  };

  const setSelfScore = (id: string, value: number) => {
    if (phase === 'saved') return;
    setSelfScores((prev) => ({ ...prev, [id]: value }));
  };

  const results = React.useMemo(() => {
    const map: Record<string, ObjectiveGrade> = {};
    if (!session || phase === 'answer') return map;
    for (const q of session.questions) {
      if (q.type === 'objective') map[q.id] = gradeObjective(q, answers[q.id] ?? []);
    }
    return map;
  }, [session, answers, phase]);

  const summary = React.useMemo(() => {
    if (!session) return null;
    return summarizeExam(session.questions, answers, selfScores);
  }, [session, answers, selfScores]);

  const pending = React.useMemo(
    () => (session ? pendingSelfScores(session.questions, selfScores) : []),
    [session, selfScores],
  );

  const save = () => {
    if (!session || !summary) return;
    saveExam({
      examId: session.def.id,
      score: summary.score,
      total: summary.total,
      autoScore: summary.autoScore,
      selfScore: summary.selfScore,
      answers,
    });
    setPhase('saved');
  };

  if (!session) {
    return (
      <div className="exam-page">
        <div className="section-head">
          <div className="eyebrow">模拟卷 · 固定抽题</div>
          <h1>模拟卷</h1>
          <div className="meta">
            两套固定卷，题目全部来自各章真实练习题。交卷后客观题自动判分并给出解析，证明题对照自评要点自行给分；
            成绩保存在本机浏览器。
          </div>
        </div>

        <p className="exam-pool-note">
          当前题库：{chapters.length ? chapters.map((c) => `第 ${c.number} 章 ${c.title}`).join('、') : '暂无章节'}
          ，共 {pool.length} 道练习题。
        </p>

        <div className="exam-cards">
          {previews.map(({ def, built }) => (
            <div className="exam-card" key={def.id}>
              <h3>{def.title}</h3>
              <p className="exam-card-desc">{def.description}</p>
              <ul className="exam-card-meta">
                <li>覆盖章节：{formatChapterRange(def.chapters)}</li>
                <li>
                  题量：客观 {def.objectiveCount} + 证明 {def.proofCount} = {def.objectiveCount + def.proofCount} 题
                </li>
                <li>建议时长：{def.minutes} 分钟（不强制交卷）</li>
                <li>题库实际可组：{built.length} 题</li>
              </ul>
              {built.shortfall.length > 0 && (
                <div className="callout warning exam-shortfall">
                  <div className="title">题库不足，如实少给题</div>
                  {built.shortfall.map((s, i) => (
                    <div key={i} className="exam-shortfall-line">
                      {s}
                    </div>
                  ))}
                </div>
              )}
              <button className="primary" onClick={() => start(def)} disabled={built.length === 0}>
                {built.length === 0 ? '题库暂无题目' : '开始作答'}
              </button>
            </div>
          ))}
        </div>

        <h3 className="exam-h3">历史记录</h3>
        {exams.length > 0 ? (
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>时间</th>
                  <th>试卷</th>
                  <th>得分</th>
                  <th>客观题</th>
                  <th>自评</th>
                </tr>
              </thead>
              <tbody>
                {exams.slice(0, 30).map((r, i) => (
                  <tr key={`${r.at}-${i}`}>
                    <td>{fmtTime(r.at)}</td>
                    <td>{paperTitle(r.examId)}</td>
                    <td className="num">
                      {r.score} / {r.total}
                    </td>
                    <td className="num">{r.autoScore}</td>
                    <td className="num">{r.selfScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="hint">还没有模拟卷记录。选一套卷开始作答，交卷并保存成绩后这里会出现记录。</p>
        )}
      </div>
    );
  }

  const answeredCount = session.questions.filter((q) => isAnswered(q, answers)).length;
  const objectiveCount = session.questions.filter((q) => q.type === 'objective').length;
  const subjectiveCount = session.questions.length - objectiveCount;

  return (
    <div className="exam-page">
      <div className="section-head exam-head">
        <div className="eyebrow">模拟卷 · {formatChapterRange(session.def.chapters)}</div>
        <h1>{session.def.title}</h1>
        <div className="meta">
          共 {session.questions.length} 题（客观 {objectiveCount} + 证明 {subjectiveCount}）· 建议时长 {session.def.minutes}{' '}
          分钟 · 已答 {answeredCount}/{session.questions.length}
        </div>
      </div>

      <div className="exam-print-only">
        <div className="exam-print-title">{session.def.title}</div>
        <div className="exam-print-meta">
          共 {session.questions.length} 题 · 建议用时 {session.def.minutes} 分钟 · 姓名 __________ · 得分 __________
        </div>
      </div>

      <div className="exam-toolbar no-print">
        <button onClick={backToList}>← 返回卷列表</button>
        <span className="grow" />
        {showTimer && (
          <span className="exam-timer">
            用时 {fmtDuration(elapsed)} / 建议 {session.def.minutes} 分钟
          </span>
        )}
        <button onClick={() => setShowTimer((v) => !v)}>{showTimer ? '隐藏计时' : '显示计时'}</button>
        <button onClick={() => window.print()}>打印卷面</button>
      </div>

      {session.shortfall.length > 0 && (
        <div className="callout warning exam-shortfall no-print">
          <div className="title">题库不足，本卷如实少给题</div>
          {session.shortfall.map((s, i) => (
            <div key={i} className="exam-shortfall-line">
              {s}
            </div>
          ))}
        </div>
      )}

      {phase === 'answer' && (
        <p className="hint no-print">作答期间不显示答案与解析；随时可以交卷，计时仅作参考，不会强制收卷。</p>
      )}

      {phase !== 'answer' && summary && (
        <div className="exam-summary no-print">
          <div className="statgrid">
            <div className="stat">
              <div className="stat-num">
                {summary.score} / {summary.total}
              </div>
              <div className="stat-label">本卷得分</div>
            </div>
            <div className="stat">
              <div className="stat-num">
                {summary.autoScore} / {objectiveCount}
              </div>
              <div className="stat-label">客观题（自动判分）</div>
            </div>
            <div className="stat">
              <div className="stat-num">
                {summary.selfScore} / {subjectiveCount}
              </div>
              <div className="stat-label">证明题（自评）</div>
            </div>
          </div>
          <p className="hint">
            得分 = 客观题自动判分 + 证明题自评给分，全部来自你的真实作答；未作答的题按 0 分计。
          </p>
        </div>
      )}

      {session.questions.map((q) => (
        <QuestionCard
          key={q.id}
          q={q}
          phase={phase}
          answer={answers[q.id] ?? []}
          grade={results[q.id]}
          selfScore={selfScores[q.id]}
          onToggleChoice={toggleChoice}
          onText={setText}
          onSelfScore={setSelfScore}
        />
      ))}

      <div className="exam-actions no-print">
        {phase === 'answer' && (
          <button className="primary" onClick={submit}>
            交卷
          </button>
        )}
        {phase === 'review' && (
          <>
            <button className="primary" onClick={save} disabled={pending.length > 0}>
              保存成绩
            </button>
            <button onClick={() => start(session.def)}>重做本卷</button>
            {pending.length > 0 && (
              <span className="hint">还有 {pending.length} 道证明题未自评，自评后才能保存成绩。</span>
            )}
          </>
        )}
        {phase === 'saved' && (
          <>
            <span className="exam-saved">成绩已保存到本机进度记录。</span>
            <button onClick={() => start(session.def)}>重做本卷</button>
            <button onClick={backToList}>返回卷列表</button>
          </>
        )}
      </div>
    </div>
  );
}
