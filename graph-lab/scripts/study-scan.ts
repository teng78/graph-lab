// 在实际浏览器中按题号打开详解和交互图。先启动生产预览，再用 SCAN_BASE 指定地址。
import { readFileSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
import { exampleSource, pythonAnchor, watches, type PythonTrace } from '../src/content/python';
import { sections } from '../src/content';
import { guides, sectionIdFor } from '../src/content/guides';
import { questions } from '../src/content/thinking';
import { appendixHints, appendixProofs } from '../src/content/study';
import { resolveXref } from '../src/content/xref';
import { allDemos } from '../src/ui/visuals/catalogue';
import { questionCases } from '../src/ui/visuals/bindings';

const base = (process.env.SCAN_BASE??'http://localhost:4173').replace(/\/$/,'');
const views = [
  {width:1440,height:900},
  {width:390,height:844},
];
const browser = await chromium.launch({channel:'chrome'});
const errors:string[]=[];
const traces:Record<string,PythonTrace>=JSON.parse(readFileSync(new URL('../src/content/python-traces.json',import.meta.url),'utf8'));
async function checkTrace(page:Page,id:string,source:string,save:boolean) {
  const trace=traces[id], anchor=pythonAnchor(id);
  if(!trace||!anchor)throw Error(id+' 缺少运行记录');
  const fold=page.locator('#'+anchor);
  await fold.evaluate((el:HTMLDetailsElement)=>{el.open=true;});
  const player=fold.locator('.py-player');
  await player.waitFor();
  const result=await player.evaluate(async (player,params)=>{
    const problems:string[]=[];
    const tick=()=>new Promise<void>(resolve=>setTimeout(resolve,0));
    const first=player.querySelector<HTMLButtonElement>('button.py-code-line[aria-current="step"]');
    if(!first||Number(first.querySelector('.py-line-no')?.textContent)!==params.first)problems.push('第一行高亮');
    const tracker=player.querySelector<HTMLSelectElement>('.py-track select')!;
    if(JSON.stringify(Array.from(tracker.options,o=>o.value))!==JSON.stringify(params.keys))problems.push('变量表');
    for(const key of params.keys) {
      tracker.value=key;
      tracker.dispatchEvent(new Event('change',{bubbles:true}));
      await tick();
      if(player.querySelector('.py-value>code')?.textContent!==key)problems.push('选变量 '+key);
      const next=player.querySelector<HTMLButtonElement>('.py-track nav button:last-child')!;
      if(!next.disabled){
        next.click();
        await tick();
        if(!player.querySelector('.py-value span code'))problems.push('未追踪到 '+key);
      }
    }
    const jump=Array.from(player.querySelectorAll<HTMLButtonElement>('button.py-code-line')).at(-1)!;
    jump.click();
    await tick();
    if(jump.getAttribute('aria-current')!=='step')problems.push('按行跳转');
    player.querySelector<HTMLButtonElement>('[aria-label="代码回到第一步"]')!.click();
    await tick();
    player.querySelector<HTMLButtonElement>('.py-controls button:nth-of-type(3)')!.click();
    await tick();
    if(player.querySelector('.py-answer pre')?.textContent!==params.result)problems.push('最终输出');
    player.querySelectorAll('details').forEach(x=>x.open=true);
    for(const x of [player,...player.querySelectorAll<HTMLElement>('.py-lines,.py-track,.py-watch,.py-controls,.py-position,.py-answer,footer')]){
      if(x.scrollWidth>x.clientWidth+2)problems.push('宽度 '+x.className);
    }
    return problems;
  },{first:trace.steps[0][0],keys:Object.keys(watches[id.slice(5)]),result:trace.result});
  if(save){
    const [download]=await Promise.all([page.waitForEvent('download'),player.getByRole('button',{name:'下载 .py'}).click()]);
    const stream=await download.createReadStream();
    const parts:Buffer[]=[];
    for await(const bytes of stream)parts.push(bytes);
    if(download.suggestedFilename()!=='graph-lab-'+id.slice(5)+'.py'||Buffer.concat(parts).toString('utf8')!==exampleSource(source,trace)){
      result.push('下载的代码或文件名与实跑样例不符');
    }
    await download.delete();
  }
  await fold.evaluate((el:HTMLDetailsElement)=>{el.open=false;});
  return result;
}
const body=sections.filter(s=>s.chapter<=10);
const chapters=guides.map(g=>g.chapter);
const used=new Set<string>();
const demos=Object.fromEntries(Object.entries(allDemos).map(([k,d])=>[k,
  d.choices.map((label,i)=>({label,length:d.build(i).frames.length}))]));
const refs=new Map<string,Set<string>>();
const note=(sid:string,anchor?:string)=>{
  if(!anchor)return;
  if(!refs.has(sid))refs.set(sid,new Set());
  refs.get(sid)!.add(anchor);
};
for(const q of questions)for(const id of q.related??[]) {
  const r=resolveXref(id);
  if(r) {
    note(r.sectionId,r.anchor);
    note(r.sectionId,pythonAnchor(id));
  }
}
for(const a of appendixHints.values())note('appendix-a',a);
for(const a of appendixProofs.values())note('appendix-b',a);

try {
  for(const viewport of views) {
    const prefix=String(viewport.width)+'px ';
    const page=await browser.newPage({viewport,reducedMotion:'reduce',colorScheme:viewport.width<500?'dark':'light'});
    page.on('pageerror',e=>errors.push(prefix+e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(prefix+m.text().slice(0,220));});
    let answers=0, companions=0, transitions=0, python=0;
    for(const ch of chapters) {
      // 每章独立加载，避免测试时一口气写入过多历史记录。
      await page.goto(base+'/?study-scan='+ch+'#/thinking#chapter-'+ch);
      await page.locator('.read-answer').first().waitFor();
      const expected=questions.filter(q=>q.id.startsWith(ch+'.')).map(q=>({
        id:q.id, sid:sectionIdFor(q.section), steps:q.steps.length, demo:questionCases[q.id],
        hint:appendixHints.get(q.id),proof:appendixProofs.get(q.id),
        code:q.related?.map(pythonAnchor).filter(Boolean)??[],
      }));
      const result=await page.evaluate(async ({expected,demos,seen})=>{
        const errors:string[]=[],visited=new Set(seen);
        let answers=0, transitions=0;
        async function until(test:()=>boolean,reason:string) {
          for(let i=0;i<80;i++){
            if(test())return;
            await new Promise<void>(r=>requestAnimationFrame(()=>r()));
          }
          throw Error(reason);
        }
        const time=()=>new Promise<void>(r=>setTimeout(r,0));
        const bad='.katex-error, .xref.missing, a a, a button, button a';
        const rows=document.querySelectorAll<HTMLLIElement>('.question-rows li');
        if(rows.length!==expected.length)throw Error('题库筛选不正确 '+rows.length+' / '+expected.length);
        for(const [i,q] of expected.entries()) {
          const row=rows[i];
          const link=row.querySelector<HTMLAnchorElement>('.read-answer')!;
          const flag=(message:string)=>errors.push(q.id+' '+message);
          if(link.getAttribute('href')!=='#/'+q.sid+'#q-'+q.id)flag('详解地址');
          row.querySelector('summary')!.click();
          await until(()=>!!row.querySelector('.q-prompt'),q.id+' 读题');
          if(row.querySelector(bad)||row.scrollWidth>row.clientWidth+2)flag('题干引用或宽度');
          link.click();
          await until(()=>!!document.querySelector('.answer-dialog[open] .answer-title, .answer-dialog[open] #answer-title'),q.id+' 打开');
          const dialog=document.querySelector<HTMLDialogElement>('.answer-dialog[open]')!;
          if(!dialog.querySelector('.answer-bar strong')?.textContent?.endsWith(' '+q.id)||
            dialog.querySelectorAll('.answer-steps li').length!==q.steps||
            !dialog.querySelector('.answer-example p')||!dialog.querySelector('.answer-trap p'))flag('正文');
          if(dialog.querySelector(bad))flag('详解引用、公式或嵌套链接');
          for(const ref of [q.hint,q.proof])if(ref&&!dialog.querySelector('a[href$="#'+ref+'"]'))flag('附录 '+ref);
          for(const anchor of q.code)if(!dialog.querySelector('a[href$="#'+anchor+'"]'))flag('缺少代码链接 '+anchor);
          const fold=dialog.querySelector('details.inline-demo')!;
          fold.querySelector('summary')!.click();
          await until(()=>!!fold.querySelector('.mini-figure'),q.id+' 展开图解');
          const player=fold.querySelector<HTMLElement>('.mini-player')!;
          const name=player.dataset.lesson!;
          const inspect=()=>{
            for(const el of [dialog,player,...player.querySelectorAll<HTMLElement>('.mini-display,.mini-narration,.mini-code,.mini-choices,.mini-controls')]){
              if(el.scrollWidth>el.clientWidth+2)flag('溢出 '+el.className+' '+(el.scrollWidth-el.clientWidth));
            }
            if(!player.querySelector('.mini-code [aria-current="step"]')||
              !player.querySelector('.mini-narration strong')?.textContent?.trim()||
              !player.querySelector('.mini-watch')?.textContent?.trim())flag('步骤或说明为空');
          };
          const pick=player.querySelector<HTMLElement>('.mini-choices [aria-pressed="true"]');
          if(name!==q.demo[0]||pick?.textContent!==demos[name][q.demo[1]].label)flag('初始图与题号不符');
          inspect();
          const next=player.querySelector<HTMLButtonElement>('.mini-controls .primary')!;
          next.click();
          await time();
          if(!player.querySelector('.mini-controls span')?.textContent?.startsWith('2 / '))flag('无法前进');
          if(!visited.has(name)){
            visited.add(name);
            const buttons=player.querySelectorAll<HTMLButtonElement>('.mini-choices [aria-pressed]');
            for (const [k,option] of demos[name].entries()) {
              buttons[k].click();
              await time();
              for(let n=1;n<=option.length;n++){
                if(n>1){next.click();await time();}
                const count=player.querySelector('.mini-controls span')?.textContent;
                if(count!==n+' / '+option.length)flag(name+' '+option.label+' 步骤 '+n+'，显示 '+count);
                inspect();
                transitions++;
              }
            }
          }
          dialog.querySelector<HTMLButtonElement>('[aria-label="关闭详解"]')!.click();
          await until(()=>!document.querySelector('.answer-dialog[open]'),q.id+' 关闭');
          if(!row.querySelector('details[open]'))flag('丢失原处');
          row.querySelector('summary')!.click();
          answers++;
        }
        return {answers,errors,visited:[...visited],transitions};
      },{expected,demos,seen:[...used]});
      answers+=result.answers;
      transitions+=result.transitions;
      for(const name of result.visited)used.add(name);
      errors.push(...result.errors.map(x=>prefix+x));
      console.log(prefix+'第 '+ch+' 章核查 '+result.answers+' 道，发现 '+result.errors.length+' 处问题');
    }

    const seen=new Set<string>();
    for (const s of [...body,...sections.filter(s=>s.id==='appendix-a'||s.id==='appendix-b')]) {
      await page.goto(base+'/#/'+s.id);
      const expected=s.blocks.filter(b=>['definition','theorem','algorithm'].includes(b.kind)).length;
      if(s.chapter<=10)await page.locator('#visual [data-lesson="'+s.number+'"]').waitFor();
      else await page.locator('[id="'+[...refs.get(s.id)!][0]+'"]').first().waitFor();
      const results=await page.evaluate(async ({anchors,body,expected,first,seen,demos})=>{
        const messages:string[]=[];
        let extra=0;
        const touched=new Set(seen);
        for(const id of anchors)if(!document.getElementById(id))messages.push('缺少 '+id);
        if(document.querySelector('.main .xref.missing,.main .katex-error,.main a a,.main a button,.main button a'))messages.push('坏引用、公式或嵌套链接');
        if(!body)return {messages,count:0,seen,extra};
        if(first&&!document.querySelector('#overview'))messages.push('缺章前主要内容');
        for(const anchor of ['memory','lesson','visual','transfer','thinking'])if(!document.getElementById(anchor))messages.push('缺少 '+anchor);
        const memory=document.querySelector<HTMLDetailsElement>('#memory')!;
        memory.open=true;
        const folds=[...document.querySelectorAll<HTMLDetailsElement>('.box .block-companion details.inline-demo')];
        if(folds.length!==expected)messages.push('概念图解数量 '+folds.length+' / '+expected);
        folds.forEach(x=>x.open=true);
        for(let i=0;i<100&&folds.some(x=>!x.querySelector('.mini-figure'));i++) {
          await new Promise<void>(r=>requestAnimationFrame(()=>r()));
        }
        if(folds.some(x=>!x.querySelector('.mini-figure')))messages.push('图解未渲染');
        if(document.documentElement.scrollWidth>innerWidth+2)messages.push('同时展开时页面溢出');
        for(const player of document.querySelectorAll<HTMLElement>('.main .mini-player')){
          if(player.scrollWidth>player.clientWidth+2)messages.push('图解溢出 '+player.dataset.lesson);
          const name=player.dataset.lesson!;
          if(touched.has(name))continue;
          touched.add(name);
          const buttons=player.querySelectorAll<HTMLButtonElement>('.mini-choices [aria-pressed]');
          for (const [k,option] of demos[name].entries()){
            buttons[k].click();
            await new Promise(r=>setTimeout(r,0));
            for(let n=1;n<=option.length;n++){
              if(n>1){
                player.querySelector<HTMLButtonElement>('.mini-controls .primary')!.click();
                await new Promise(r=>setTimeout(r,0));
              }
              if(player.querySelector('.mini-controls span')?.textContent!==n+' / '+option.length||
                player.scrollWidth>player.clientWidth+2||!player.querySelector('.mini-code [aria-current="step"]')){
                messages.push(name+' '+option.label+' 第 '+n+' 步');
              }
              extra++;
            }
          }
        }
        return {messages,count:folds.length,seen:[...touched],extra};
      },{anchors:[...(refs.get(s.id)??[])],body:s.chapter<=10,expected,first:s.number.endsWith('.1'),seen:[...used,...seen],demos});
      companions+=results.count;
      transitions+=results.extra;
      for(const name of results.seen)seen.add(name);
      errors.push(...results.messages.map(x=>prefix+s.number+' '+x));
      for(const b of s.blocks){
        if(b.kind!=='algorithm')continue;
        const problems=await checkTrace(page,b.id,b.python,viewport.width===1440);
        errors.push(...problems.map(x=>prefix+b.id+' '+x));
        python++;
      }
    }
    if(python!==Object.keys(traces).length)errors.push(prefix+'未核对所有 Python 记录');
    console.log(prefix+'Python 跟读 '+python+' 段'+(viewport.width===1440?'，已逐个下载对照':''));
    for(const key of Object.keys(demos))if(!seen.has(key))errors.push(prefix+'站内没有入口 '+key);
    console.log(prefix+'详解 '+answers+' 道，概念图解 '+companions+' 处，'+seen.size+' 种图解，共检查 '+transitions+' 帧');
    used.clear();
    await page.close();
  }
} finally{
  await browser.close();
}
console.log('总计发现 '+errors.length+' 处问题');
for(const problem of new Set(errors))console.error(problem);
if(errors.length)process.exitCode=1;
