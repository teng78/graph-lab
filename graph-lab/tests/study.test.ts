import { describe, expect, it } from 'vitest';
import { chapters, sections, sectionById } from '../src/content';
import { guides, guideBySection, sectionIdFor } from '../src/content/guides';
import { questions, questionById, questionMentions, sectionQuestions } from '../src/content/thinking';
import { appendixHints, appendixProofs, studyRoutes, studySections, petersenRoute } from '../src/content/study';
import { resolveXref } from '../src/content/xref';
import { buildIndex, searchIndex } from '../src/content/search';
import { allDemos, demoCaptions, demos } from '../src/ui/visuals/catalogue';
import { questionCases, blockHelp, companion, algorithmLab } from '../src/ui/visuals/bindings';

const body = sections.filter(s => s.chapter <= 10);
const counts = [25,47,54,41,34,19,36,46,32,39];
const expected = counts.flatMap((n,i) => Array.from({length:n}, (_,j)=>(i+1)+'.'+(j+1)));
const indexed = buildIndex(chapters);

function checkLink(id:string) {
  if (id.startsWith('q-')) {
    expect(questionById.has(id.slice(2)),id).toBe(true);
    return;
  }
  const target = resolveXref(id);
  expect(target,id).toBeDefined();
  const s = sectionById.get(target!.sectionId);
  expect(s,id).toBeDefined();
  if (id.startsWith('lab-')) expect(s!.blocks.some(b=>b.kind==='lab' && b.lab.id===id),id).toBe(true);
}

function checkDemo(key:[string, number?]) {
  const [name, index=0] = key;
  expect(allDemos[name]?.choices[index],name+' '+index).toBeTruthy();
  expect(demoCaptions[name] ?? guideBySection.get(name)?.ask,name).toBeTruthy();
}

describe('按印刷题号核查思考题', () => {
  it('十章连续编号，每题恰好出现一次，按小节分组不改变印刷顺序', () => {
    expect(questions.map(q=>q.id)).toEqual(expected);
    expect(body.flatMap(s=>sectionQuestions(s.number).map(q=>q.id))).toEqual(expected);
    expect(body.filter(s=>!sectionQuestions(s.number).length).map(s=>s.number)).toEqual(['7.2']);
    expect(questionById.size).toBe(373);
  });

  it.each(body)('$number 题意、直觉、逐步解释、例子、易错点、关联入口齐备', (s) => {
    const next=body[body.indexOf(s)+1];
    for(const q of sectionQuestions(s.number)) {
      expect(q.id.split('.')[0]).toBe(String(s.chapter));
      expect(q.page,q.id).toBeGreaterThanOrEqual(s.page);
      expect(q.page,q.id).toBeLessThanOrEqual(next?.page??161);
      expect(q.steps.length,q.id).toBeGreaterThanOrEqual(3);
      expect(q.related?.length,q.id).toBeGreaterThanOrEqual(2);
      expect(q.related).not.toContain('q-'+q.id);
      for(const field of [q.title,q.prompt,q.idea,...q.steps,q.example,q.pitfall]) {
        expect(field.trim(),q.id).toBeTruthy();
        expect(field,q.id).not.toMatch(/TODO|待填写|待补充|undefined|�/);
        for(const ref of field.matchAll(/\[\[([^|\]]+)(?:\|[^\]]+)?\]\]/g)) checkLink(ref[1]);
      }
      q.related!.forEach(checkLink);
      checkDemo(questionCases[q.id]);
    }
  });

  it('修订题号保留勘误后的对应内容', () => {
    expect(questionById.get('7.15')?.prompt).toContain('有向圈');
    expect(questionById.get('10.32')?.prompt).toContain('连通');
    expect(questionById.get('10.33')?.prompt).toContain('二分图');
  });

  it('附录能按原题号回查，提示、证明和详解互相独立', () => {
    expect(appendixHints.size).toBe(71);
    expect(appendixProofs.size).toBe(99);
    for(const index of [appendixHints,appendixProofs]) {
      expect(new Set(index.values()).size).toBe(index.size);
      for(const id of index.keys()) expect(questionById.has(id),id).toBe(true);
    }
    const proofBlocks=sectionById.get('appendix-b')!.blocks;
    for(const [id,anchor] of appendixProofs) {
      expect(proofBlocks.some((b,i)=>b.kind==='heading'&&(b.anchor??'block-'+i)===anchor&&b.text.includes(id)),id).toBe(true);
    }
  });

  it('识别连续列出的题号，保留算法、小节和公式中的数字', () => {
    const text='算法 7.4 见小节 7.5，思考题 7.15、7.16 与 7.18，另见思考题 10.32—10.33。';
    const hits=questionMentions(text);
    expect(hits.map(h=>text.slice(h.start,h.end))).toEqual(['思考题 7.15','7.16','7.18','思考题 10.32','10.33']);
    expect(questionMentions('例 2.3 和定理 2.4，思考题 5.999')).toEqual([]);
    expect(questionMentions('2.1、2.2、2.3',true).map(h=>h.id)).toEqual(['2.1','2.2','2.3']);
  });

  it('题号检索优先定位详解，同号小节使用单独的排序规则', () => {
    expect(indexed.filter(h=>h.kind==='thinking').map(h=>h.anchor)).toEqual(expected.map(id=>'q-'+id));
    expect(indexed.filter(h=>h.kind==='guide'&&h.anchor==='memory')).toHaveLength(10);
    expect(indexed.filter(h=>h.kind==='guide'&&h.anchor==='overview')).toHaveLength(10);
    for (const q of ['思考题7.15','Q7.15','q 7．15','7.15']) expect(searchIndex(indexed,q)[0]?.anchor).toBe('q-7.15');
    expect(searchIndex(indexed,'2.3')[0]?.kind).toBe('section');
    expect(searchIndex(indexed,'思考题 2.3')[0]?.anchor).toBe('q-2.3');
  });
  it('一次能搜全 42 个跟读入口，函数可带括号，保留教材算法名',()=>{
    const entries=indexed.filter(h=>h.kind==='python');
    expect(entries).toHaveLength(42);
    for(const word of ['Python','逐行跟读'])expect(searchIndex(indexed,word).filter(h=>h.kind==='python')).toEqual(entries);
    for(const query of ['ford_fulkerson','ford_fulkerson()','python ford_fulkerson']) {
      expect(searchIndex(indexed,query)[0].anchor).toBe('python-7-4-ff');
    }
    expect(searchIndex(indexed,'DFSCV')[0].anchor).toBe('algo-2-2');
    expect(searchIndex(indexed,'dijkstra()')[0].anchor).toBe('python-6-1');
  });
});

describe('章前导读、概念速记和跨章联动', () => {
  it('十问均落到本章真实题号，沿用教材同一组点和边',()=>{
    const g=allDemos.petersen.build(0).frames[0].graph;
    const edges=(h:typeof g)=>h.edges.map(e=>[e.u,e.v].sort().join('')).sort();
    expect(petersenRoute).toHaveLength(10);
    for(const [k,x] of petersenRoute.entries()){
      expect(x.q.split('.')[0]).toBe(String(k+1));
      expect(questionById.get(x.q),x.q).toBeDefined();
      const [demo,index]=questionCases[x.q];
      expect(allDemos[demo].build(index).frames.some(f=>JSON.stringify(edges(f.graph))===JSON.stringify(edges(g))),x.q).toBe(true);
    }
  });
  it('每章都有导读，速记和目标覆盖全部三十节', () => {
    expect(guides.map(g=>g.chapter)).toEqual([1,2,3,4,5,6,7,8,9,10]);
    expect(body).toHaveLength(30);
    expect(guides.flatMap(g=>g.lessons.map(l=>l.number))).toEqual(body.map(s=>s.number));
    for(const g of guides) {
      expect(g.story && g.question).toBeTruthy();
      expect(new Set(g.recall.map(r=>r.section))).toEqual(new Set(g.lessons.map(l=>l.number)));
      for(const r of g.recall) expect(r.concept && r.key && r.trap).toBeTruthy();
      for(const l of g.lessons) {
        const section=sectionIdFor(l.number);
        expect(l.ask && l.analogy && l.goal && l.bridge).toBeTruthy();
        checkLink(l.lab);
        expect(resolveXref(l.lab)!.sectionId,l.lab).toBe(section);
        expect(sectionById.get(l.to)!.chapter,l.number).not.toBe(g.chapter);
        checkDemo([l.number]);
      }
    }
    expect(Object.keys(demos).sort()).toEqual(body.map(s=>s.number).sort());
  });

  it('先修和应用可以往返，串讲路线每站都能打开小节图解', () => {
    const byId=new Map(studySections.map(s=>[s.id,s]));
    for(const s of studySections) {
      for(const to of s.usedBy) expect(byId.get(to)?.requires,to).toContain(s.id);
      for(const from of s.requires) expect(byId.get(from)?.usedBy,from).toContain(s.id);
    }
    for (const r of studyRoutes) {
      expect(new Set(r.sections.map(n=>n.split('.')[0])).size).toBeGreaterThan(1);
      for(const n of r.sections) expect(guideBySection.has(n),n).toBe(true);
    }
  });

  it('每个定义、定理和算法都有就地图解，算法另有相关实验', () => {
    let count=0;
    for(const s of body) for(const b of s.blocks) {
      if(b.kind!=='definition'&&b.kind!=='theorem'&&b.kind!=='algorithm')continue;
      const help=blockHelp(b.id,s.id,b.kind==='algorithm');
      expect(help?.match,b.id).toBeTruthy();
      checkDemo(help!.match!);
      if(b.kind==='algorithm')checkLink(help!.lab!.anchor!);
      count++;
    }
    expect(count).toBeGreaterThanOrEqual(256);
    for(const [anchor,match] of Object.entries(companion)){checkLink(anchor);checkDemo(match);}
    for(const [anchor,lab] of Object.entries(algorithmLab)){checkLink(anchor);checkLink(lab);}
    expect(Object.keys(questionCases).sort()).toEqual([...expected].sort());
  });
});
