import type { Graph } from '../../core/graph';

export type Position = [number, number];
export type TagSet = Record<string, string>;
// 小图顶点为单字符，边 id 由两个端点和可选重边后缀组成。
export interface Frame {
  graph: Graph;
  title: string;
  why: string;
  watch: string;
  active: number;
  marked?: string[];
  accent?: string[];
  third?: string[];
  tags?: TagSet;
  reversed?: string[];
  routes?: Record<string,Position[]>;
  table?: { caption:string; headers:string[]; rowNames?:string[]; data:(string|number)[][]; highlight?:[number,number][] };
  regions?: { polygon: string; label: string; x: number; y: number }[];
}
export interface Model {
  code: string[];
  frames: Frame[];
  selection?: string[];
}
export type Build = (choice: number, selection?: string[], parameter?: number) => Model;
export interface Parameter {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  seek?: number | 'end';
}
export interface LabCase {
  choices: string[];
  build: Build;
  geometry?: boolean;
  locked?: boolean;
  slider?: (choice:number) => Parameter | undefined;
  pick?: { target:'vertex'|'edge'; action:'one'|'set'; prompt:string };
}
export function graph(labels: string, points: Position[], pairs: string, directed = false, weights: number[] = []): Graph {
  return {
    directed,
    vertices: Array.from(labels, (id, i) => ({ id, label: id, x: points[i][0], y: points[i][1] })),
    edges: pairs.split(' ').filter(Boolean).map((id, i) => ({ id, u: id[0], v: id[1], w: weights[i] ?? 1 })),
  };
}
export const ring = (n: number, rx = 116, ry = 70): Position[] =>
  Array.from({ length: n }, (_, i) => [168 + rx * Math.sin(2 * Math.PI * i / n), 100 - ry * Math.cos(2 * Math.PI * i / n)]);
export const bowtie = (extra = '', tail = false) => graph(tail ? '123456' : '12345',
  [[37,42],[37,158],[133,100],[225,42],[225,158],[305,158]],
  '12 23 31 34 45 53' + (tail ? ' 56' : '') + (extra && ' ' + extra));
export const triangle: Position[] = [[44,155],[166,36],[288,155]];
export const square: Position[] = [[62,36],[269,36],[269,161],[62,161]];
export const ids = (g: Graph) => g.vertices.map(v => v.id);
export const edgeIds = (g: Graph) => g.edges.map(e => e.id);
export const weights = (g: Graph): TagSet => Object.fromEntries(g.edges.map(e => [e.id, String(e.w)]));
export const show = (items: (string | number)[]) => items.length ? items.join('、') : '无';
export const pair = (id: string) => id[0] + '–' + id[1];
export const pairsOf = (edges: string[]) => show(edges.map(pair));
export const without = (g: Graph, ...drop: string[]): Graph => ({ ...g, edges: g.edges.filter(e => !drop.includes(e.id)) });
export function findEdge(g: Graph, a: string, b: string) {
  return g.edges.find(e => (e.u === a && e.v === b) || (!g.directed && e.u === b && e.v === a))!.id;
}
export const fmtNumber = (n: number) => Number(n.toFixed(2));
export function clipGraph(g: Graph, positions: Record<string, Position>): Graph {
  return { ...g, vertices: g.vertices.map(v => {
    const p = positions[v.id];
    return p ? { ...v, x: p[0], y: p[1] } : v;
  }) };
}
