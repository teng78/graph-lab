// 最大流 / 最小割：Edmonds–Karp（BFS 取最短增广路）。术语与记号取自教材 7.5 节。
import { compareLabel, type EdgeId, type Graph, type VertexId } from '../graph';
import {
  cloneLabels,
  cloneMarks,
  type AlgorithmRun,
  type MarkRole,
  type Step,
  type StepState,
} from '../steps';

export interface FlowArc {
  edgeId: EdgeId;
  u: VertexId;
  v: VertexId;
  capacity: number;
  flow: number;
  reverse: boolean;
}

export interface Augmentation {
  path: VertexId[];
  arcs: { edgeId: EdgeId; forward: boolean }[];
  bottleneck: number;
  flowAfter: number;
}

export interface MaxFlowResult {
  maxFlow: number;
  /** 每条边上的流量（无向图按所选方向，正值） */
  flow: Record<EdgeId, number>;
  /** 残量：键为 `${edgeId}:fwd` 或 `${edgeId}:bwd` */
  residual: Record<string, number>;
  source: VertexId;
  sink: VertexId;
  augmentations: Augmentation[];
  /** 最小割：S 含源，T 含汇 */
  minCut: { S: VertexId[]; T: VertexId[]; cutEdges: EdgeId[]; capacity: number };
}

/** 教材算法 7.4（印刷页 110）按两组勘误修正，插入局部副本后行号顺延。 */
export const FLOW_PSEUDOCODE = [
  'while G_f 含 f 增广路 P do',
  '  r ← min{ r(u,v) : ⟨u,v⟩ ∈ P 经过的所有弧 }',
  '  foreach ⟨u,v⟩ ∈ P 经过的所有弧 do',
  '    r′′ ← r',
  '    if ⟨v,u⟩ ∈ A then',
  '      r′ ← min{ f(⟨v,u⟩), r }',
  '      f(⟨v,u⟩) ← f(⟨v,u⟩) − r′',
  '      r′′ ← r − r′',
  '    if ⟨u,v⟩ ∈ A then',
  '      f(⟨u,v⟩) ← f(⟨u,v⟩) + r′′',
  '输出 ⟨f⟩',
];

export const FLOW_PRECONDITIONS = [
  '流网络 G = ⟨V, A, c, s, t⟩：容量 c(a) ≥ 0；源 s 与汇 t 都必须在图中且 s ≠ t',
  '有向图：每条边就是一条弧 ⟨u,v⟩，容量取边权；无向图：每条边视为一对反向弧，两个方向的容量都等于边权',
  '教材算法 7.4（福特-法尔克森）用 DFS 找增广路；本实现按 BFS 找最短增广路（Edmonds–Karp），见教材印刷页 111「课外阅读」',
  '剩余容量 r(u,v) 按教材定义；结果按边给出两个方向的分量，键为 `边ID:fwd`（u→v）与 `边ID:bwd`（v→u）；同一对顶点有多条弧时把分量相加才是 r(u,v)',
  '无向边只记录正的净流量大小，方向由剩余容量判断：r(fwd) < c ⇔ 净流量沿 u→v',
  'BFS 按邻点标签升序（同标签按边 ID），结果可复现',
  '剩余网络中从 s 可达的顶点构成 S，其余构成 T；由定理 7.7，最大流的值等于最小割的容量',
];

/** 步骤上限：超过后只保留关键步骤，结论仍由完整算法得出。 */
const MAX_STEPS = 600;
/** 无向图方向指派搜索的规模上限，超过后只按边的存储方向 u→v 解释。 */
const ORIENT_LIMIT = 20;
const EPS = 1e-9;

interface EdgeState {
  id: EdgeId;
  u: VertexId;
  v: VertexId;
  cap: number;
  /** 沿 u→v 的净流量：有向图 0 ≤ x ≤ cap，无向图 −cap ≤ x ≤ cap */
  x: number;
}

interface Slot {
  from: VertexId;
  to: VertexId;
  edge: EdgeState;
  /** 沿该槽行进时是否顺着边的存储方向 u→v */
  forward: boolean;
}

function assertNetwork(g: Graph, source: VertexId, sink: VertexId): void {
  const has = (id: VertexId) => g.vertices.some((v) => v.id === id);
  if (!has(source)) throw new Error(`源 ${source} 不在图中，无法求最大流`);
  if (!has(sink)) throw new Error(`汇 ${sink} 不在图中，无法求最大流`);
  if (source === sink) throw new Error('源与汇是同一个顶点：流网络要求 t ≠ s');
  for (const e of g.edges) {
    if (!has(e.u) || !has(e.v)) throw new Error(`边 ${e.id} 引用了不存在的顶点`);
    if (!Number.isFinite(e.w)) throw new Error(`边 ${e.id} 的容量 ${e.w} 不是有限数`);
    if (e.w < 0) throw new Error(`边 ${e.id} 的容量 ${e.w} 为负：容量必须非负`);
  }
}

function solve(
  g: Graph,
  source: VertexId,
  sink: VertexId,
  record: boolean,
): { result: MaxFlowResult; steps: Step[] } {
  assertNetwork(g, source, sink);
  const directed = g.directed;
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const name = (id: VertexId) => labelOf.get(id) ?? id;
  const states: EdgeState[] = g.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, cap: e.w, x: 0 }));

  const resFwd = (s: EdgeState) => s.cap - s.x;
  const resBwd = (s: EdgeState) => (directed ? s.x : s.cap + s.x);
  const resOf = (slot: Slot) => (slot.forward ? resFwd(slot.edge) : resBwd(slot.edge));
  const slotName = (slot: Slot) => `${name(slot.from)}→${name(slot.to)}`;
  const edgeName = (s: EdgeState) => `${name(s.u)}${directed ? '→' : '–'}${name(s.v)}`;

  const adj = new Map<VertexId, Slot[]>();
  for (const v of g.vertices) adj.set(v.id, []);
  for (const s of states) {
    adj.get(s.u)!.push({ from: s.u, to: s.v, edge: s, forward: true });
    adj.get(s.v)!.push({ from: s.v, to: s.u, edge: s, forward: false });
  }
  for (const [, list] of adj) {
    list.sort((a, b) => {
      const c = compareLabel(labelOf.get(a.to) ?? '', labelOf.get(b.to) ?? '');
      if (c !== 0) return c;
      // 同向的几个残量分量中优先撤回已发出的反向流，再用正向余量。
      if (directed && a.forward !== b.forward) return a.forward ? 1 : -1;
      if (a.edge.id !== b.edge.id) return a.edge.id < b.edge.id ? -1 : 1;
      return a.forward === b.forward ? 0 : a.forward ? -1 : 1;
    });
  }

  const steps: Step[] = [];
  let vMarks: Record<VertexId, MarkRole[]> = {};
  let eMarks: Record<EdgeId, MarkRole[]> = {};
  const vLabels: Record<VertexId, string> = {};
  let truncated = false;
  let round = 0;
  let total = 0;
  let bottleneck: number | undefined;
  let local: number | undefined;
  let queue: VertexId[] = [];
  let changed = new Set<EdgeId>();

  const addV = (id: VertexId, role: MarkRole) => {
    const list = vMarks[id] ?? [];
    if (!list.includes(role)) vMarks[id] = [...list, role];
  };
  const delV = (id: VertexId, role: MarkRole) => {
    if (!vMarks[id]) return;
    vMarks[id] = vMarks[id].filter((r) => r !== role);
  };
  const addE = (id: EdgeId, role: MarkRole) => {
    const list = eMarks[id] ?? [];
    if (!list.includes(role)) eMarks[id] = [...list, role];
  };
  const delE = (id: EdgeId, role: MarkRole) => {
    if (!eMarks[id]) return;
    eMarks[id] = eMarks[id].filter((r) => r !== role);
  };

  const flowText = (s: EdgeState) => {
    if (directed) return String(s.x);
    if (s.x > 0) return `${s.x}（${name(s.u)}→${name(s.v)}）`;
    if (s.x < 0) return `${-s.x}（${name(s.v)}→${name(s.u)}）`;
    return '0';
  };
  const flowMagnitude = (s: EdgeState) => (directed ? s.x : Math.abs(s.x));

  const refreshSaturated = () => {
    for (const s of states) delE(s.id, 'saturated');
    for (const s of states) if (resFwd(s) <= 0) addE(s.id, 'saturated');
  };

  const stateOf = (note?: string): StepState => ({
    vars: [
      { name: 'val(f)', value: String(total) },
      { name: '可增量 r', value: bottleneck === undefined ? '—' : String(bottleneck) },
      { name: '本弧 r′′', value: local === undefined ? '—' : String(local) },
      { name: 'while 轮次', value: String(round) },
    ],
    queue: queue.map(name),
    table: {
      headers: ['弧', '流量 f', '容量 c', 'r(u,v)', 'r(v,u)'],
      rows: states.map((s) => ({
        key: s.id,
        cells: [
          { value: edgeName(s) },
          { value: flowText(s), changed: changed.has(s.id) },
          { value: String(s.cap) },
          { value: String(resFwd(s)) },
          { value: String(resBwd(s)) },
        ],
      })),
    },
    note,
  });

  const push = (
    step: { kind: string; codeLine?: number; title: string; why: string; note?: string },
    essential = true,
  ) => {
    if (!record) return;
    if (!essential && steps.length >= MAX_STEPS) {
      truncated = true;
      return;
    }
    refreshSaturated();
    const edgeLabels: Record<EdgeId, string> = {};
    for (const s of states) edgeLabels[s.id] = `${flowMagnitude(s)}｜${s.cap}`;
    steps.push({
      kind: step.kind,
      codeLine: step.codeLine,
      title: step.title,
      why: step.why,
      vertexMarks: cloneMarks(vMarks),
      edgeMarks: cloneMarks(eMarks),
      vertexLabels: cloneLabels(vLabels),
      edgeLabels,
      state: stateOf(step.note),
    });
    changed = new Set<EdgeId>();
  };

  const resetRoundMarks = () => {
    vMarks = {};
    eMarks = {};
    addV(source, 'source');
    addV(sink, 'sink');
  };

  resetRoundMarks();
  push({
    kind: 'init',
    codeLine: 1,
    title: '初始化：流 f 取零流，剩余容量 r = c',
    why: '教材算法 7.4 的初值是零流：每条弧的流量为 0，剩余网络 G_f 就是原流网络。',
  });

  const augmentations: Augmentation[] = [];

  for (;;) {
    round += 1;
    resetRoundMarks();

    const prev = new Map<VertexId, Slot>();
    const labeled = new Set<VertexId>([source]);
    queue = [source];
    addV(source, 'discovered');
    push(
      {
        kind: 'bfs-start',
        codeLine: 1,
        title: `第 ${round} 轮：在剩余网络 G_f 中找 f 增广路`,
        why: '从源 s 出发做 BFS：只走剩余容量 r(u,v) > 0 的弧，BFS 找到的第一条 s-t 路就是最短增广路。',
      },
      false,
    );

    let found = false;
    while (queue.length > 0 && !found) {
      const u = queue.shift()!;
      addV(u, 'current');
      push(
        {
          kind: 'dequeue',
          codeLine: 1,
          title: `出队 ${name(u)}`,
          why: `按先进先出取出队首 ${name(u)}，检查它的每条出弧能否继续标号。`,
        },
        false,
      );
      for (const slot of adj.get(u) ?? []) {
        const r = resOf(slot);
        if (r <= 0) continue;
        if (labeled.has(slot.to)) continue;
        labeled.add(slot.to);
        prev.set(slot.to, slot);
        addV(slot.to, 'discovered');
        addE(slot.edge.id, 'tree');
        queue.push(slot.to);
        push(
          {
            kind: 'label',
            codeLine: 1,
            title: `标号 ${name(slot.to)}（经弧 ${slotName(slot)}）`,
            why: `剩余容量 r = ${r} > 0 且 ${name(slot.to)} 尚未标号，标号后入队。`,
          },
          false,
        );
        if (slot.to === sink) {
          found = true;
          break;
        }
      }
      delV(u, 'current');
      addV(u, 'visited');
    }

    if (!found) {
      push({
        kind: 'no-path',
        codeLine: 1,
        title: '剩余网络 G_f 中不存在 f 增广路',
        why: '队列已空而汇 t 仍未标号：G_f 不含 f 增广路，由定理 7.6，当前流 f 就是最大流。',
      });
      break;
    }

    const slots: Slot[] = [];
    for (let v = sink; v !== source; ) {
      const slot = prev.get(v)!;
      slots.push(slot);
      v = slot.from;
    }
    slots.reverse();
    const path: VertexId[] = [source, ...slots.map((s) => s.to)];

    for (const slot of slots) addE(slot.edge.id, 'path');
    push({
      kind: 'path',
      codeLine: 1,
      title: `找到增广路 P：${path.map(name).join(' → ')}`,
      why: 'BFS 首次标号汇 t，沿前驱回溯得到一条最短增广路 P（P 上各弧的剩余容量都大于 0）。',
    });

    let r = Number.POSITIVE_INFINITY;
    for (const slot of slots) r = Math.min(r, resOf(slot));
    bottleneck = r;
    push({
      kind: 'bottleneck',
      codeLine: 2,
      title: `可增量 r = ${r}`,
      why:
        `可增量是 P 上各弧剩余容量的最小值（算法 7.4 第 2 行）：` +
        `${slots.map((s) => `r(${slotName(s)}) = ${resOf(s)}`).join('，')}。`,
    });

    for (const slot of slots) {
      local = r;
      push({
        kind: 'reset-local', codeLine: 4,
        title: `${slotName(slot)} 重新取 r′′ = ${r}`,
        why: '每条弧各领一份相同的增广量。上一条弧即使把整份额度用于退回旧流，也不会改变这一份。',
      }, false);
      if (slot.forward) slot.edge.x += r;
      else slot.edge.x -= r;
      changed.add(slot.edge.id);
      push(
        {
          kind: 'augment',
          codeLine: !directed || slot.forward ? 10 : 7,
          title: `沿弧 ${slotName(slot)} 增广 ${r}`,
          why: !directed ? '用净流量记账。两端的正负号对应方向，本轮只更新这条边的净流。'
            : slot.forward
              ? `此步使用正向剩余容量，按勘误后的第 10 行增加 r′′ = ${r}。`
              : `按第 7 行撤回 ${name(slot.to)}→${name(slot.from)} 上的 ${r} 单位旧流。这一步沿残量网络的反向弧走。`,
        },
        false,
      );
      if (directed && !slot.forward) {
        local = 0;
        push({
          kind: 'refund', codeLine: 8, title: `本弧用完额度，r′′ = 0，整条路仍有 r = ${r}`,
          why: '播放器按残量分量找路，此步选中的是撤销旧流的分量。全部额度已用于撤回，不再加到正向弧。',
        }, false);
      }
    }

    local = undefined;
    total += r;
    push({
      kind: 'augmented',
      codeLine: 3,
      title: `本轮增广完成：val(f) = ${total}`,
      why: `沿 P 增广可增量 r = ${r} 后，流的值增加 r；只要 G_f 里还有增广路，流就还能变大。`,
      note: `累计增广 ${augmentations.length + 1} 次。`,
    });
    bottleneck = undefined;

    augmentations.push({
      path,
      arcs: slots.map((s) => ({ edgeId: s.edge.id, forward: s.forward })),
      bottleneck: r,
      flowAfter: total,
    });
  }

  // 最小割：剩余网络中从 s 可达的顶点构成 S
  const reach = new Set<VertexId>([source]);
  const walk = [source];
  while (walk.length) {
    const u = walk.shift()!;
    for (const slot of adj.get(u) ?? []) {
      if (resOf(slot) <= 0 || reach.has(slot.to)) continue;
      reach.add(slot.to);
      walk.push(slot.to);
    }
  }
  const S = g.vertices.filter((v) => reach.has(v.id)).map((v) => v.id);
  const T = g.vertices.filter((v) => !reach.has(v.id)).map((v) => v.id);
  // 源汇割 C_{S,T}：尾在 S、头在 T 的弧；无向边的两个方向里只有一个从 S 指向 T
  const cutStates = states.filter((s) => {
    if (s.u === s.v) return false;
    const uIn = reach.has(s.u);
    const vIn = reach.has(s.v);
    return directed ? uIn && !vIn : uIn !== vIn;
  });
  const capacity = cutStates.reduce((acc, s) => acc + s.cap, 0);

  let netInflow = 0;
  for (const s of states) {
    if (s.v === sink) netInflow += s.x;
    if (s.u === sink) netInflow -= s.x;
  }
  const maxFlow = netInflow;
  if (maxFlow !== total) {
    throw new Error(`内部自检失败：累计增广量 ${total} 与按弧算出的 val(f) = ${maxFlow} 不一致`);
  }
  if (capacity !== maxFlow) {
    throw new Error(
      `最大流最小割自检失败：val(f) = ${maxFlow}，但割 c(S,T) = ${capacity}，二者必须相等（定理 7.7）`,
    );
  }

  const flow: Record<EdgeId, number> = {};
  const residual: Record<string, number> = {};
  for (const s of states) {
    flow[s.id] = flowMagnitude(s);
    residual[`${s.id}:fwd`] = resFwd(s);
    residual[`${s.id}:bwd`] = resBwd(s);
  }

  resetRoundMarks();
  for (const id of S) addV(id, 'discovered');
  for (const s of cutStates) addE(s.id, 'cut');
  push({
    kind: 'cut',
    codeLine: 1,
    title: `最小割：S = {${S.map(name).join(', ')}}，T = {${T.map(name).join(', ')}}`,
    why:
      '在剩余网络 G_f 中从 s 可达的顶点构成 S，其余构成 T；' +
      '所有尾在 S、头在 T 的弧构成源汇割 C_{S,T}。',
    note: `割边：{${cutStates.map(edgeName).join(', ') || '∅'}}；c(S,T) = ${capacity}。`,
  });

  if (truncated) {
    push({
      kind: 'truncated',
      codeLine: 1,
      title: '步骤已截断',
      why: `步骤数超过 ${MAX_STEPS}，后续 BFS 细节不再逐条记录；结论仍由完整算法得出。`,
    });
  }

  push({
    kind: 'done',
    codeLine: 11,
    title: `最大流 val(f) = ${maxFlow}，最小割容量 c(S,T) = ${capacity}`,
    why:
      `由最大流最小割定理（定理 7.7），最大流的值等于所有源汇割容量的最小值，这里二者都是 ${maxFlow}；` +
      `共增广 ${augmentations.length} 次。`,
    note: `输出 ⟨f⟩：val(f) = ${maxFlow}，c(S,T) = ${capacity}。`,
  });

  return {
    result: {
      maxFlow,
      flow,
      residual,
      source,
      sink,
      augmentations,
      minCut: { S, T, cutEdges: cutStates.map((s) => s.id), capacity },
    },
    steps,
  };
}

export function runMaxFlow(graph: Graph, source: VertexId, sink: VertexId): AlgorithmRun<MaxFlowResult> {
  const { result, steps } = solve(graph, source, sink, true);
  return { steps, result, pseudocode: FLOW_PSEUDOCODE, preconditions: FLOW_PRECONDITIONS };
}

export function maxFlowValue(graph: Graph, source: VertexId, sink: VertexId): number {
  return solve(graph, source, sink, false).result.maxFlow;
}

export function minCutOf(graph: Graph, source: VertexId, sink: VertexId): MaxFlowResult['minCut'] {
  return solve(graph, source, sink, false).result.minCut;
}

/** 把结果拆成弧表：有向图每条边一条弧，无向图每条边一对反向弧（reverse 标记方向）。 */
export function buildFlowArcs(graph: Graph, result: MaxFlowResult): FlowArc[] {
  const arcs: FlowArc[] = [];
  for (const e of graph.edges) {
    const fwd = result.residual[`${e.id}:fwd`] ?? 0;
    const net = e.w - fwd;
    arcs.push({ edgeId: e.id, u: e.u, v: e.v, capacity: e.w, flow: Math.max(0, net), reverse: false });
    if (!graph.directed) {
      arcs.push({ edgeId: e.id, u: e.v, v: e.u, capacity: e.w, flow: Math.max(0, -net), reverse: true });
    }
  }
  return arcs;
}

export function isFlow(
  graph: Graph,
  source: VertexId,
  sink: VertexId,
  flow: Record<EdgeId, number>,
): { ok: boolean; reason: string } {
  const labelOf = new Map(graph.vertices.map((v) => [v.id, v.label] as const));
  const name = (id: VertexId) => labelOf.get(id) ?? id;
  const has = (id: VertexId) => graph.vertices.some((v) => v.id === id);
  if (!has(source)) return { ok: false, reason: `源 ${source} 不在图中` };
  if (!has(sink)) return { ok: false, reason: `汇 ${sink} 不在图中` };
  if (source === sink) return { ok: false, reason: '源与汇是同一个顶点：流网络要求 t ≠ s' };

  const record = flow ?? {};
  const edgeById = new Map(graph.edges.map((e) => [e.id, e] as const));
  for (const key of Object.keys(record)) {
    if (!edgeById.has(key)) return { ok: false, reason: `流量记录里出现了图中不存在的边 ${key}` };
    if (!Number.isFinite(record[key])) return { ok: false, reason: `边 ${key} 的流量不是有限数` };
  }

  for (const e of graph.edges) {
    const f = record[e.id] ?? 0;
    const arc = `${name(e.u)}${graph.directed ? '→' : '–'}${name(e.v)}`;
    if (e.w < 0) return { ok: false, reason: `边 ${arc} 的容量 ${e.w} 为负，构不成流网络` };
    if (graph.directed && f < 0) {
      return { ok: false, reason: `违反容量约束 (7.8)：弧 ${arc} 的流量 ${f} 为负` };
    }
    if (Math.abs(f) > e.w + EPS) {
      return { ok: false, reason: `违反容量约束 (7.8)：弧 ${arc} 的流量 ${f} 超过容量 ${e.w}` };
    }
  }

  const balance = new Map<VertexId, number>();
  for (const v of graph.vertices) balance.set(v.id, 0);
  const conserved = () => {
    for (const v of graph.vertices) {
      if (v.id === source || v.id === sink) continue;
      const b = balance.get(v.id) ?? 0;
      if (Math.abs(b) > EPS) {
        return { ok: false, reason: `违反守恒约束 (7.9)：顶点 ${name(v.id)} 的流入量与流出量相差 ${b}` };
      }
    }
    return { ok: true, reason: '' };
  };

  if (graph.directed) {
    for (const e of graph.edges) {
      if (e.u === e.v) continue;
      const f = record[e.id] ?? 0;
      balance.set(e.u, (balance.get(e.u) ?? 0) - f);
      balance.set(e.v, (balance.get(e.v) ?? 0) + f);
    }
    const check = conserved();
    if (!check.ok) return check;
  } else {
    // 无向边是一对反向弧，流量记录只给大小，需要指派方向后才能谈守恒
    const items = graph.edges.filter((e) => e.u !== e.v && (record[e.id] ?? 0) !== 0);
    const signs = items.length <= ORIENT_LIMIT ? [1, -1] : [1];
    const assign = (i: number): boolean => {
      if (i === items.length) return conserved().ok;
      const e = items[i];
      const m = Math.abs(record[e.id] ?? 0);
      for (const sign of signs) {
        balance.set(e.u, (balance.get(e.u) ?? 0) - sign * m);
        balance.set(e.v, (balance.get(e.v) ?? 0) + sign * m);
        if (assign(i + 1)) return true;
        balance.set(e.u, (balance.get(e.u) ?? 0) + sign * m);
        balance.set(e.v, (balance.get(e.v) ?? 0) - sign * m);
      }
      return false;
    };
    if (!assign(0)) {
      return {
        ok: false,
        reason: '违反守恒约束 (7.9)：无论把各条无向边的流量朝哪个方向指派，都存在流入量 ≠ 流出量的顶点',
      };
    }
  }

  const val = balance.get(sink) ?? 0;
  return { ok: true, reason: `可行流：容量约束 (7.8) 与守恒约束 (7.9) 都满足，val(f) = ${val}` };
}
