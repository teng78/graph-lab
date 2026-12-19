import { describe, expect, it } from 'vitest';
import { ch08 } from '../src/content/ch08';
import { ch10 } from '../src/content/ch10';
import { specToGraph } from '../src/content/spec';
import type { GraphSpec } from '../src/content/types';
import { dominationNumber, runGreedyDominatingSet } from '../src/core/algorithms/sets';
import {
  dualGraph, facesFromRotation, geometricCrossings, rotationFromPositions, runFaceColoring,
} from '../src/core/algorithms/planarity';

function planeExercise(id: string) {
  const block = ch10.sections.flatMap(s => s.blocks).find(b => b.kind === 'exercise' && b.exercise.id === id);
  if (block?.kind !== 'exercise' || !block.exercise.graph) throw new Error('缺少练习配图 ' + id);
  const graph = specToGraph(block.exercise.graph);
  expect(geometricCrossings(graph).count).toBe(0);
  const rotation = rotationFromPositions(graph);
  const { faces } = facesFromRotation(graph, rotation);
  return { graph, rotation, faces, exercise: block.exercise };
}

describe('用课程中的实际配图复核结论', () => {
  it('8.5 双星树实验只在剩余图中选点，选 4 点，最优只需 2 点', () => {
    const lab = ch08.sections[1].blocks.find(b => b.kind === 'lab' && b.lab.id === 'lab-8-2-greedy-dom');
    if (lab?.kind !== 'lab') throw new Error('缺少点支配集实验');
    const variants = lab.lab.params?.variants as { graph: GraphSpec }[];
    const g = specToGraph(variants[1].graph);
    expect(g.vertices).toHaveLength(8);
    expect(dominationNumber(g)).toBe(2);
    expect(runGreedyDominatingSet(g).result).toMatchObject({ size: 4, optimal: false });
  });

  it('10.1 三棱柱有 2 个三角形面与 3 个四边形面，边数与判分一致', () => {
    const { graph, faces, exercise } = planeExercise('ex-10-1-b');
    expect(graph.vertices).toHaveLength(6);
    expect(faces.map(f => f.edges.length).sort()).toEqual([3, 3, 4, 4, 4]);
    expect(graph.edges).toHaveLength(9);
    expect(exercise.validatorParams?.expect).toBe(graph.edges.length);
    expect(Number(exercise.answer)).toBe(graph.edges.length);
  });

  it('10.2 六边形加弦的对偶图保留 7 条边，最少用 3 种颜色', () => {
    const { graph, rotation, faces, exercise } = planeExercise('ex-10-2-b');
    expect(faces).toHaveLength(3);
    expect(dualGraph(graph, rotation).graph.edges).toHaveLength(7);
    const { numColors } = runFaceColoring(graph, rotation).result;
    expect(numColors).toBe(3);
    expect(exercise.validatorParams?.expect).toBe(numColors);
    expect(Number(exercise.answer)).toBe(numColors);
  });
});
