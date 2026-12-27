import { describe, expect, it } from 'vitest';
import { ch03 } from '../src/content/ch03';
import { specToGraph } from '../src/content/spec';
import type { GraphSpec } from '../src/content/types';
import { runHamiltonian, runTreeCheck } from '../src/core/algorithms/cycles';
import { gradeObjective } from '../src/core/exam';
import { components, degree, type Graph } from '../src/core/graph';
import { getAlgo } from '../src/labs/algoRegistry';
import { checkProperty, optimum } from '../src/labs/setProps';
import { getValidator } from '../src/labs/validators';

const blocks = ch03.sections.flatMap(s => s.blocks);

function figureSpec(id: string) {
  const block = blocks.find(b => b.kind === 'figure' && b.id === id);
  if (block?.kind !== 'figure') throw new Error('缺少配图 ' + id);
  return block.graph;
}

const figure = (id: string) => specToGraph(figureSpec(id));

function grade(id: string, input: string) {
  const block = blocks.find(b => b.kind === 'exercise' && b.exercise.id === id);
  if (block?.kind !== 'exercise') throw new Error('缺少自测 ' + id);
  return gradeObjective({ exercise: block.exercise }, [input]);
}

function edgeless(n: number) {
  return specToGraph({ vertices: Array.from({ length: n }, (_, i) => ({ label: String(i + 1) })), edges: [] });
}

const walk = getValidator('walk-valid')!;
const side = getValidator('bipartite-side')!;
const run = (id: string, g: Graph) => getAlgo(id)!.run(g, {});

describe('第三章的二分划分', () => {
  it('K3,2 只有两种完整选侧，独立集可以是其中的真子集', () => {
    const g = figure('fig-3-6');
    const solutions = [];
    for (let mask = 0; mask < 32; mask++) {
      const picked = g.vertices.filter((_, i) => mask & (1 << i));
      const result = checkProperty(g, 'bipartite-side', picked.map(v => v.id), []);
      const labels = picked.map(v => v.label).join(' ');
      expect(side(g, labels).ok).toBe(result.ok);
      if (result.ok) solutions.push(labels);
    }
    expect(solutions).toEqual(['v1 v2 v3', 'v4 v5']);
    const one = [g.vertices[0].id];
    expect(checkProperty(g, 'independent-set', one, []).ok).toBe(true);
    const incomplete = checkProperty(g, 'bipartite-side', one, []);
    expect(incomplete.conflictEdges).toHaveLength(4);
    expect(incomplete.reason).toContain('都未选中');
    const sample = optimum(g, 'bipartite-side');
    expect(checkProperty(g, 'bipartite-side', sample.vertexIds, []).ok).toBe(true);
  });

  it('图 3.5 可独立翻转第二个分支，同时服从题目指定的 v1', () => {
    for (const answer of ['v1 v2 v3', 'v5，v2，v1']) expect(grade('ex-3-2-b', answer).correct).toBe(true);
    for (const answer of ['v1', 'v1 v2', 'v3 v4', 'v4 v5']) expect(grade('ex-3-2-b', answer).correct).toBe(false);
    expect(side(figure('fig-3-5'), 'v4 v5').ok).toBe(true);
  });

  it('思考题 3.18、3.26 的两侧都非空，展示与判题一致', () => {
    for (const n of [0, 1, 2, 3]) {
      const g = edgeless(n);
      const { result } = run('bipartite', g);
      expect(result.bipartite).toBe(n >= 2);
      const picked = g.vertices.filter(v => result.colors[v.id] === 0).map(v => v.id);
      expect(checkProperty(g, 'bipartite-side', picked, []).ok).toBe(n >= 2);
      expect(optimum(g, 'bipartite-side').size >= 0).toBe(n >= 2);
    }
  });
});

describe('第三章的迹、闭迹与欧拉回路', () => {
  it('图 3.9 接受两种合法走法，拒绝起点错误、漏边和走完后折返', () => {
    const check = (seq: string) => grade('ex-3-3-c', seq).correct;
    const forward = 'v1 v2 v3 v4 v2 v5 v6 v1';
    expect(check(forward)).toBe(true);
    expect(check('v1 v6 v5 v2 v4 v3 v2 v1')).toBe(true);
    expect(check('v2 v3 v4 v2 v5 v6 v1 v2')).toBe(false);
    expect(check('v1 v2 v5 v6 v1')).toBe(false);
    expect(check(forward + ' v2 v1')).toBe(false);
    expect(walk(figure('fig-3-9'), forward, { mode: 'cycle' }).ok).toBe(false);
  });

  it('思考题 3.1 区分同边往返与平行边，欧拉迹允许两端不同', () => {
    const spec: GraphSpec = { vertices: [{ label: 'a' }, { label: 'b' }], edges: [{ u: 'a', v: 'b' }] };
    const single = specToGraph(spec);
    expect(walk(single, 'a b', { mode: 'euler' }).ok).toBe(true);
    expect(walk(single, 'a b', { mode: 'euler', closed: true }).ok).toBe(false);
    for (const mode of ['euler', 'trail', 'cycle']) {
      expect(walk(single, 'a b a', { mode }).ok).toBe(false);
    }
    const parallel = specToGraph({ ...spec, edges: [...spec.edges, ...spec.edges] });
    expect(walk(parallel, 'a b a', { mode: 'euler', closed: true }).ok).toBe(true);
    expect(walk(parallel, 'a b a b', { mode: 'trail' }).ok).toBe(false);
    const directed = specToGraph({ ...spec, directed: true });
    expect(walk(directed, 'b a', { mode: 'euler' }).ok).toBe(false);
  });

  it('书中图 3.1(b) 含重边和自环，第 9 步仍有独立可用的边', () => {
    const g = figure('fig-3-1b');
    const input = 'v1 v2 v1 v2 v3 v3 v4 v5 v5 v4';
    expect(walk(g, input, { mode: 'euler' }).ok).toBe(true);
    expect(walk(g, input + ' v5', { mode: 'euler' }).ok).toBe(false);
  });

  it('思考题 3.33 的零长度迹不能称为闭迹', () => {
    expect(run('euler', edgeless(0)).result.type).toBe('none');
    const g = edgeless(1);
    expect(run('euler', g).result).toMatchObject({ type: 'trail', vertexSequence: [g.vertices[0].id] });
    expect(walk(g, '1', { mode: 'euler' }).ok).toBe(true);
    expect(walk(g, '1', { mode: 'euler', closed: true }).ok).toBe(false);
  });
});

describe('思考题跨节沿用的图', () => {
  it('图 1.6(a) 的彼得森图在四个实验中共用，复核奇偶圈、周长与哈密尔顿路', () => {
    const spec = figureSpec('fig-3-petersen');
    const g = specToGraph(spec);
    expect(g.vertices).toHaveLength(10);
    expect(g.edges).toHaveLength(15);
    expect(g.vertices.every(v => degree(g, v.id) === 3)).toBe(true);
    expect(runTreeCheck(g).result.isTree).toBe(false);
    expect(run('bipartite', g).result.bipartite).toBe(false);
    expect(run('euler', g).result.oddVertices).toHaveLength(10);
    expect(run('hamiltonian', g).result).toMatchObject({ exists: false, solved: true });
    for (const seq of ['1 2 3 4 5 1', '1 2 7 10 8 6 1', '1 2 3 4 9 7 10 8 6 1']) {
      expect(walk(g, seq, { mode: 'cycle' }).ok).toBe(true);
    }
    expect(walk(g, '5 1 2 3 4 9 7 10 8 6', { mode: 'path' }).ok).toBe(true);
    expect(runHamiltonian(g, { cycle: false }).result.exists).toBe(true);
    const labs = blocks.filter(b => b.kind === 'lab' &&
      (b.lab.params?.variants as { graph: GraphSpec }[] | undefined)?.some(v => v.graph === spec));
    expect(labs).toHaveLength(4);
  });

  it('思考题 3.51 的七点反例没有全点圈，枚举 126 个删点集均不超界', () => {
    const g = figure('fig-3-4-gstar');
    expect(g.vertices).toHaveLength(7);
    expect(components(g)).toHaveLength(1);
    expect(runHamiltonian(g).result).toMatchObject({ exists: false, solved: true });
    const maxima = Array<number>(6).fill(0);
    for (let mask = 1; mask < 127; mask++) {
      const vertices = g.vertices.filter((_, i) => !(mask & (1 << i)));
      const kept = new Set(vertices.map(v => v.id));
      const edges = g.edges.filter(e => kept.has(e.u) && kept.has(e.v));
      const count = components({ ...g, vertices, edges }).length;
      const k = 7 - vertices.length;
      maxima[k - 1] = Math.max(maxima[k - 1], count);
      expect(count).toBeLessThanOrEqual(k);
    }
    expect(maxima).toEqual([1, 2, 3, 3, 2, 1]);
  });
});
