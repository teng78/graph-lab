// 互动实验分发器。新增实验组件后在这里登记 kind。
// 通用规则：只要 params 里给了 algorithm / algorithms / property，
// 就交给通用实验组件驱动（真实算法或性质判定），不必为每一节写专用组件。
import React from 'react';
import type { LabSpec } from '../content/types';
import { LabPredictDelete } from './LabPredictDelete';
import { LabDfsTrace } from './LabDfsTrace';
import { LabBfsCompare } from './LabBfsCompare';
import { LabAlgoPlayer } from './LabAlgoPlayer';
import { LabCompareRuns } from './LabCompareRuns';
import { LabSelectSet } from './LabSelectSet';
import { getCustomComponent } from './customComponents';
import { useProgress } from '../store/progress';
import { specToGraph } from '../content/spec';
import { LabHead } from './LabHead';

export interface LabProps {
  spec: LabSpec;
  sectionId: string;
}

const REGISTRY: Partial<Record<LabSpec['kind'], React.ComponentType<LabProps>>> = {
  'predict-delete': LabPredictDelete,
  'dfs-trace': LabDfsTrace,
  'dfs-bfs': LabBfsCompare,
  'cut-set': LabPredictDelete,
};

/**
 * 没有专用组件的 kind 退回到通用实验：仍然由真实算法/性质判定驱动，
 * 而不是显示「尚未实现」。映射关系写在这里，方便内容审校时核对语义是否对得上。
 */
export const IMPLEMENTED_KINDS = Object.keys(REGISTRY) as LabSpec['kind'][];

export const KIND_FALLBACK: Partial<
  Record<LabSpec['kind'], { algorithm?: string; algorithms?: string[]; property?: string; component?: string }>
> = {
  blocks: { algorithm: 'blocks' },
  matching: { algorithms: ['maximal-matching', 'max-matching'] },
  flow: { algorithm: 'max-flow' },
  bipartite: { algorithm: 'bipartite' },
  walk: { algorithms: ['euler', 'chinese-postman'] },
  'color-order': { algorithm: 'compare-colorings' },
  'planar-drag': { algorithm: 'planar-embedding' },
  'arc-reverse': { algorithms: ['reachability', 'scc'] },
  'euler-hamilton': { algorithms: ['euler', 'hamiltonian'] },
  'postman-tsp': { algorithms: ['chinese-postman', 'tsp-exact'] },
  'weight-edit': { algorithms: ['dijkstra', 'kruskal'] },
  'set-select': { property: 'independent-set' },
  'graph-sync': { component: 'graph-basics' },
};

export function LabView({ spec, sectionId }: { spec: LabSpec; sectionId: string }) {
  // 仅在首次实际操作时保存当时实验的起始图。普通阅读不产生实验记录。
  const markUsed = () => {
    const { labGraphs, saveLabGraph } = useProgress.getState();
    if (!labGraphs[spec.id]) saveLabGraph(spec.id, { version: 1, ...specToGraph(spec.graph) });
  };

  let Comp = REGISTRY[spec.kind];
  let effective = spec;
  let fallbackNote = '';

  // 通用实验：按 params 决定用哪个组件（优先于 kind）
  if (typeof spec.params?.algorithm === 'string') Comp = LabAlgoPlayer;
  else if (Array.isArray(spec.params?.algorithms)) Comp = LabCompareRuns;
  else if (typeof spec.params?.property === 'string') Comp = LabSelectSet;

  // custom：按 params.component 查注册表
  if (!Comp && spec.kind === 'custom') {
    Comp = getCustomComponent((spec.params?.component as string) ?? 'modify-edge');
  }

  // 没有专用组件的 kind：用真实算法/性质判定的通用实验兜底
  if (!Comp) {
    const fb = KIND_FALLBACK[spec.kind];
    if (fb) {
      effective = { ...spec, params: { ...spec.params, ...fb } };
      if (fb.algorithm) {
        Comp = LabAlgoPlayer;
        fallbackNote = `本互动由「${fb.algorithm}」的真实运行结果驱动。`;
      } else if (fb.algorithms) {
        Comp = LabCompareRuns;
        fallbackNote = `本互动由「${fb.algorithms.join(' 与 ')}」的真实运行结果对照驱动。`;
      } else if (fb.property) {
        Comp = LabSelectSet;
        fallbackNote = `本互动按「${fb.property}」的性质判定驱动。`;
      } else if (fb.component) {
        Comp = getCustomComponent(fb.component);
        fallbackNote = `本互动由「${fb.component}」组件驱动。`;
      }
    }
  }

  if (!Comp) {
    return (
      <div className="lab">
        <LabHead spec={spec} />
        <div className="feedback bad">该互动（{spec.kind}）尚未实现。</div>
      </div>
    );
  }
  return (
    <div className="lab" id={spec.id}
      onClickCapture={event => {
        if ((event.target as Element).closest('button:not(:disabled),[role=button]')) markUsed();
      }}
      onChangeCapture={markUsed}
      onKeyDown={event => {
        const target = event.target as Element;
        if (event.defaultPrevented && (target.closest('[role=button]') || target.closest('.player'))) markUsed();
      }}>
      <Comp spec={effective} sectionId={sectionId} />
      {fallbackNote && <p className="hint">{fallbackNote}</p>}
    </div>
  );
}
