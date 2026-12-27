// 只在开发机上录制固定输入。发布版按需读取静态轨迹，不接收或执行读者代码。
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sections } from '../src/content';

const scripts:Record<string,string>={};
for(const s of sections.filter(s=>s.chapter<=10))for(const b of s.blocks) {
  if(b.kind==='algorithm') scripts[b.id]=b.python;
}
const result=spawnSync(process.env.PYTHON??'python',[
  '-X','utf8','-P','-S',fileURLToPath(new URL('./record-python.py',import.meta.url)),
],{
  env:{...process.env,PYTHONHASHSEED:'0',PYTHONPATH:''},
  input: JSON.stringify(scripts), maxBuffer:8*1024*1024, timeout:30000, encoding:'utf8',
});
if(result.error)throw result.error;
if(result.status!==0)throw new Error(result.stderr);
const traces=JSON.parse(result.stdout);
const total=Object.values<{steps:unknown[]}>(traces).reduce((n,item)=>n+item.steps.length,0);
// 一行一个算法，方便复查讲义修改后是哪几条轨迹发生了变化。
const contents='{\n'+Object.entries(traces).map(([k,t])=>'  '+JSON.stringify(k)+':'+JSON.stringify(t)).join(',\n')+'\n}\n';
const file=new URL('../src/content/python-traces.json',import.meta.url);
if(process.argv.includes('--check')){
  if(readFileSync(file,'utf8').replaceAll('\r\n','\n')!==contents)throw Error('轨迹与讲义不一致，请运行 npm run record:python');
}else{
  writeFileSync(file,contents);
}
console.log(Object.keys(traces).length+' 段 Python 参考实现，'+total+' 个执行位置。所有例子的断言均通过。');
