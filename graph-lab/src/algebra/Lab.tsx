import type { ComponentType } from 'react';
import { labId, url, questions } from './catalog';
import { RichText } from '../ui/RichText';
import { blank, useTJ, type History } from './store';
import type { LabProps, LabState } from './types';
import { Cosets } from './labs/Cosets';
import { Early } from './labs/Early';
import { Permutations, Polygon, Lagrange, Euler } from './labs/Groups';
import { Coding } from './labs/Coding';
import { Isomorphism, DirectProduct, Quotient, Alternating } from './labs/Structure';
import { Late } from './labs/Late';

export const registry: Record<string, [string, ComponentType<LabProps>]> = {
  '3.1': ['余数栏与等边三角形', Early],
  '3.2': ['哪一条群公理失败了？', Early],
  '3.3': ['子群的逐对检验', Early],
  '4.1': ['第一次回到零', Early],
  '4.2': ['单位根的乘法', Early],
  '4.3': ['用二进制逐步求幂', Early],
  '5.1': ['从右向左追踪置换', Permutations],
  '5.2': ['正多边形的旋转和反射', Polygon],
  '6.1': ['左右陪集为什么有时不一样？', Cosets],
  '6.2': ['按左陪集分组', Lagrange],
  '6.3': ['先检查条件，再算余数', Euler],
  '8.1': ['翻转比特，找最近的码字', Coding],
  '8.2': ['异或封闭与基的生成', Coding],
  '8.3': ['逐格验算生成矩阵和校验矩阵', Coding],
  '8.4': ['查伴随式，试着纠正接收字', Coding],
  '9.1': ['哪种对应能保持运算？', Isomorphism],
  '9.2': ['直积的运算表和元素阶', DirectProduct],
  '10.1': ['换代表元会改变乘积吗？', Quotient],
  '10.2': ['用三循环生成交错群', Alternating],
  '12.1': ['剪切、旋转与四个矩阵群', Late],
  '12.2': ['等距变换一定线性吗？', Late],
  '16.1': ['在两张运算表中找单位和零因子', Late],
  '16.2': ['从消去律到乘法逆元', Late],
};

export function Lab({ id }: { id: string }) {
  const key = labId(id);
  const { data, update, playing } = useTJ();
  const replay = questions.find((v) => v.lesson === id && v.id === playing?.question);
  const { past, now, future } = data.labs[key] ?? blank;
  const save = (h: History) => update({ labs: { ...data.labs, [key]: h } });
  const change = (patch: LabState) =>
    save({ past: [...past.slice(-59), now], now: { ...now, ...patch }, future: [] });
  const undo = () => save({ past: past.slice(0, -1), now: past.at(-1)!, future: [now, ...future] });
  const redo = () => save({ past: [...past, now], now: future[0], future: future.slice(1) });
  const reset = () => save({ past: [...past.slice(-59), now], now: {}, future: [] });
  if (!registry[id]) return <div>尚未实现</div>;
  const [title, Component] = registry[id];
  return (
    <section id={key} className="lab tj-lab" data-source="supplement">
      <div className="tj-bar">
        <h3>{title}</h3>
        <small>互动实验 · 本站补充</small>
      </div>
      {replay && playing && (
        <div className="tj-caution">
          正在回放自测 {replay.id.split('-').at(-1)}　·　原作答　
          {replay.q.options ? <RichText text={playing.input} /> : playing.input || '纸上自评'}　
          <a href={url(id, replay.id)}>返回作答处</a>
        </div>
      )}
      <div className="row no-print">
        <button disabled={!past.length} onClick={undo}>
          ↶ 回退
        </button>
        <button disabled={!future.length} onClick={redo}>
          ↷ 重做
        </button>
        <button onClick={reset}>复位</button>
      </div>
      <Component id={id} state={now} change={change} />
    </section>
  );
}
