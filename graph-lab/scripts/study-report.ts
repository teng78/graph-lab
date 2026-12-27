import { readFileSync, writeFileSync } from 'node:fs';
import { pythonAnchor, type PythonTrace } from '../src/content/python';
import { chapters } from '../src/content';
import { guides, guideByChapter } from '../src/content/guides';
import { questions, sectionQuestions } from '../src/content/thinking';
import { appendixHints, appendixProofs, studyRoutes, petersenRoute } from '../src/content/study';
import { allDemos, demos } from '../src/ui/visuals/catalogue';
import { blockHelp, questionCases } from '../src/ui/visuals/bindings';

const base='https://teng78.github.io/graph-lab/#/';
const link=(title:string,path:string)=>`[${title}](${base}${path})`;
const total=(numbers:number[])=>numbers.reduce((a,b)=>a+b,0);
const recall=total(guides.map(g=>g.recall.length));
const models=Object.values(allDemos);
const choices=total(models.map(d=>d.choices.length));
const transitions=total(models.flatMap(d=>d.choices.map((_,k)=>d.build(k).frames.length)));
const summary:string[]=[], detail:string[]=[], examples:string[]=[];
const traces:Record<string,PythonTrace>=JSON.parse(readFileSync(new URL('../src/content/python-traces.json',import.meta.url),'utf8'));
let blocks=0, covered=0, algorithms=0, withLab=0;
for(const ch of chapters.slice(0,10)) {
  const main=ch.sections[0];
  const guide=guideByChapter.get(ch.number)!;
  const exercises=ch.sections.flatMap(s=>sectionQuestions(s.number));
  const first=exercises[0].id, last=exercises.at(-1)!.id;
  const stepCount=total(exercises.map(q=>q.steps.length));
  const count=(lookup:Map<string,string>)=>exercises.filter(q=>lookup.has(q.id)).length;
  const range=link(first+' – '+last,'thinking#chapter-'+ch.number);
  const memory=link(guide.recall.length+' 条',main.id+'#memory');
  summary.push(`| ${link(ch.number+' '+ch.title,main.id+'#overview')} | ${guide.lessons.length} | ${memory} | ${range} | ${exercises.length} | ${stepCount} | ${count(appendixHints)} | ${count(appendixProofs)} |`);
  for(const s of ch.sections) {
    const items=sectionQuestions(s.number);
    let n=0, demosHere=0, alg=0;
    for(const b of s.blocks) {
      if(b.kind!=='algorithm'&&b.kind!=='definition'&&b.kind!=='theorem')continue;
      n++;
      const help=blockHelp(b.id,s.id,b.kind==='algorithm');
      if(help?.match)demosHere++;
      if(b.kind==='algorithm'){
        alg++;
        if(help?.lab)withLab++;
        const trace=traces[b.id], anchor=pythonAnchor(b.id);
        if(trace&&anchor)examples.push(`| ${s.number} | ${link(b.label,s.id+'#'+anchor)} | ${trace.question} | ${trace.steps.length} |`);
      }
    }
    covered+=demosHere;
    blocks+=n;
    algorithms+=alg;
    const itemLink=link(items.length?items.length+' 题':'2 道关联题',s.id+'#thinking');
    detail.push(`| ${link(s.number+' '+s.title,s.id+'#lesson')} | ${link(demos[s.number].choices.length+' 种',s.id+'#visual')} | ${demosHere} / ${n} | ${alg} | ${itemLink} | ${link('跨章想一想',s.id+'#transfer')} |`);
  }
}
const linked=questions.filter(q=>questionCases[q.id]).length;
const lines=[
  '# 图论正文学习入口核对表',
  '',
  `正文 ${guides.length} 章、${Object.keys(demos).length} 节，配有 ${recall} 条概念速记。${link('思考题库','thinking')}按印刷题号收录 ${questions.length} 道，共 ${total(questions.map(q=>q.steps.length))} 步推导。每题另有题意、直觉、例子、易错点和关联阅读。`,
  '',
  `附录 A 有 ${appendixHints.size} 条提示，附录 B 有 ${appendixProofs.size} 道证明，均能从对应题解跳转。它们与站内分步解析分开标注。第 7.2 节没有独立编号的思考题，列出的 7.7 与 7.19 只在原节计数。第 7.15、10.32、10.33 题按教材勘误处理。`,
  '',
  '| 章前导读 | 小节 | 概念速记 | 题号 | 题数 | 推导步数 | 附录 A | 附录 B |',
  '|---|---:|---:|---|---:|---:|---:|---:|',
  ...summary,
  '',
  '## 就地展开的交互图解',
  '',
  `${covered} / ${blocks} 处定义、定理和算法提供就地图解，${withLab} / ${algorithms} 处算法另有实验入口，${linked} / ${questions.length} 道思考题提供关联图解。相同模型可以从不同例子开始。全站共用 ${models.length} 个模型、${choices} 种预设情形、${transitions} 帧。帧数按预设计算，不包括拖动、改选或自行编辑完整实验产生的状态。`,
  '',
  '| 小节 | 节首预设 | 配图解的定义、定理和算法 | 其中算法 | 思考题 | 迁移 |',
  '|---|---:|---:|---:|---:|---|',
  ...detail,
  '',
  '## Python 逐行跟读',
  '',
  `共 ${examples.length} 个可下载示例，记录 ${total(Object.values(traces).map(t=>t.steps.length))} 处执行位置。点击算法跳到跟读器。可选变量、定位下一次变化，或点行号定位同一行在循环里的下次执行。记录来自固定输入的本机运行，修改输入后可在自己的 Python 环境中复现。`,
  '',
  '| 小节 | 跟读入口 | 试着找答案 | 记录位置数 |',
  '|---|---|---|---:|',
  ...examples,
  '',
  '## 跨章串讲',
  '',
  '同一张彼得森图，保留路口的编号，从不同章节接着问。',
  '',
  ...petersenRoute.map((x,i)=>'- '+link('第 '+(i+1)+' 章 · '+x.ask,'map#petersen-'+(i+1))+'　'+link('思考题 '+x.q,'sec-'+questions.find(q=>q.id===x.q)!.section.replace('.','-')+'#q-'+x.q)),
  '',
  '再沿不同问题，试着把几章的工具一起用。',
  '',
  ...studyRoutes.map(route=>'- '+route.title+'　'+route.sections.map(n=>link(n,'sec-'+n.replace('.','-')+'#visual')).join(' → ')),
  '',
  '用 `npm run report:study` 重新生成本表。运行 `npm run check:python` 对照本机的 Python 实跑结果，`npm run scan:study` 可逐题在浏览器中打开详解、图解，逐个检查代码示例和下载文件。',
  '',
];
writeFileSync(new URL('../docs/study-report.md',import.meta.url),lines.join('\n'));
console.log(lines[2]);
console.log(lines.find(s=>s.includes('个模型')));
console.log(lines.find(s=>s.includes('个可下载示例')));
