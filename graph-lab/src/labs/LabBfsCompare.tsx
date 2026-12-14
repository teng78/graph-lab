// 同一张图切换 DFS / BFS，对照栈、队列与生成树。
import React from 'react';
import { runDfs } from '../core/algorithms/dfs';
import { runBfs } from '../core/algorithms/bfs';
import { StepPlayer } from '../ui/StepPlayer';
import { specToGraph } from '../content/spec';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';

export function LabBfsCompare({ spec }: LabProps) {
  const graph = React.useMemo(() => specToGraph(spec.graph), [spec.graph]);
  const [algo, setAlgo] = React.useState<'dfs' | 'bfs'>('dfs');
  const [index, setIndex] = React.useState(0);
  const [answered, setAnswered] = React.useState<Record<string, { correct: boolean; chosen: number }>>({});

  const start = graph.vertices.find((v) => v.label === (spec.start ?? '1'))?.id ?? graph.vertices[0]?.id;
  const dfs = React.useMemo(() => runDfs(graph, { start }), [graph, start]);
  const bfs = React.useMemo(() => runBfs(graph, start), [graph, start]);
  const run = algo === 'dfs' ? dfs : bfs;

  const labelOf = new Map(graph.vertices.map((v) => [v.id, v.label] as const));
  const edgeName = (id: string) => {
    const e = graph.edges.find((x) => x.id === id);
    return e ? `${labelOf.get(e.u)}–${labelOf.get(e.v)}` : id;
  };

  return (
    <div>
      <LabHead spec={spec} />
      <div className="row" style={{ display: 'flex', gap: 6 }}>
        <button
          className={algo === 'dfs' ? 'active' : ''}
          onClick={() => { setAlgo('dfs'); setIndex(0); }}
        >
          DFS（栈）
        </button>
        <button
          className={algo === 'bfs' ? 'active' : ''}
          onClick={() => { setAlgo('bfs'); setIndex(0); }}
        >
          BFS（队列）
        </button>
      </div>

      <StepPlayer
        run={run}
        index={index}
        onIndexChange={setIndex}
        graph={graph}
        answeredPauses={answered}
        onAnswerPause={(id, chosen, correct) => setAnswered((a) => ({ ...a, [id]: { correct, chosen } }))}
      />

      <div className="table-scroll">
      <table className="data" style={{ marginTop: 8 }}>
        <thead>
          <tr>
            <th>对照</th>
            <th>DFS</th>
            <th>BFS</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>访问顺序</td>
            <td>{dfs.result.order.map((id) => labelOf.get(id)).join(' → ')}</td>
            <td>{bfs.result.order.map((id) => labelOf.get(id)).join(' → ')}</td>
          </tr>
          <tr>
            <td>生成树边</td>
            <td>{dfs.result.treeEdges.map(edgeName).join('、')}</td>
            <td>{bfs.result.treeEdges.map(edgeName).join('、')}</td>
          </tr>
          <tr>
            <td>使用的结构</td>
            <td>递归调用栈</td>
            <td>先进先出队列</td>
          </tr>
          <tr>
            <td>树的意义</td>
            <td>不保证最短</td>
            <td>最短路树（按边数）</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>
  );
}
