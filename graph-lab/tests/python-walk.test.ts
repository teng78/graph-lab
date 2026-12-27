import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { sections } from '../src/content';
import { exampleSource, type PythonTrace, track, watches } from '../src/content/python';

const records:Record<string,PythonTrace>=JSON.parse(readFileSync(new URL('../src/content/python-traces.json',import.meta.url),'utf8'));
const algorithms=sections.filter(s=>s.chapter<=10).flatMap(s=>s.blocks.filter(b=>b.kind==='algorithm'));

describe('Python 跟读记录',()=>{
  it('每段参考实现对应一个可运行例子和重点变量',()=>{
    expect(algorithms).toHaveLength(42);
    expect(algorithms.map(a=>a.id).sort()).toEqual(Object.keys(records).sort());
    expect(Object.keys(watches).map(id=>'algo-'+id).sort()).toEqual(Object.keys(records).sort());
  });

  it.each(algorithms)('$id 行号、代码版本、调用栈和变量都能还原',b=>{
    const t=records[b.id];
    expect(createHash('sha256').update(b.python).digest('hex')).toBe(t.digest);
    const code=exampleSource(b.python,t);
    const lines=code.split('\n');
    expect(code).toContain('ans = ');
    expect(code.endsWith('print(ans)\n')).toBe(true);
    expect(t.question&&t.takeaway&&t.result).toBeTruthy();
    const {states,changes}=track(t.steps);
    for(const [i,[line,stack]] of t.steps.entries()){
      expect(stack.length).toBeGreaterThan(0);
      expect(line).toBeGreaterThan(0);
      expect(line).toBeLessThanOrEqual(t.end);
      expect(lines[line-1]?.trim()).toBeTruthy();
      expect(lines[line-1]).toBe(b.python.split('\n')[line-1]);
      expect(JSON.stringify(states[i])).not.toMatch(/ at 0x[\da-f]+>|C:\\Users\\|D:\\/);
    }
    for(const name of Object.keys(watches[b.id.slice(5)])){
      expect(changes[name]?.length,b.id+' '+name).toBeGreaterThan(0);
      for(const i of changes[name])expect(states[i][name]).toBeDefined();
    }
    expect(t.steps.at(-1)![3]).toBeDefined();
  });

  it('从回退旧流的时刻可以直接跳到下一段重新取 1 的位置',()=>{
    const t=records['algo-7-4-ff'];
    const {changes,states}=track(t.steps);
    expect(changes.r2.map(i=>states[i].r2)).toEqual(['1','0','1']);
    expect(t.result).toContain("('A', '2'): 1");
    expect(t.result).toContain("('A', '1'): 0");
  });
});
