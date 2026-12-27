import { sections, sectionById } from './index';
import { guides, sectionIdFor } from './guides';
import type { Section } from './types';
import { questionMentions } from './thinking';

// 先修和应用关系只需录入一次。两端都能在侧栏与知识图里查询。
const deps = new Map(sections.map(s => [s.id, {
  before: new Set(s.requires),
  after: new Set(s.usedBy),
}]));
function connect(a: string, b: string) {
  if (a === b) return;
  deps.get(a)?.after.add(b);
  deps.get(b)?.before.add(a);
}
for (const s of sections) {
  s.requires.forEach(id => connect(id, s.id));
  s.usedBy.forEach(id => connect(s.id, id));
}
for (const chapter of guides) {
  for (const lesson of chapter.lessons) {
    const src = sectionIdFor(lesson.number);
    const target = sectionById.get(lesson.to);
    if (target && target.chapter < chapter.chapter) connect(target.id, src);
    else if (target) connect(src, target.id);
  }
}

// 用题号给附录建立稳定的双向链接。印刷页码不能用来区别同一页的两道题。
export const appendixHints = new Map<string, string>();
export const appendixProofs = new Map<string, string>();
for (const b of sectionById.get('appendix-a')!.blocks) {
  if (b.kind === 'list') for (const item of b.items) {
    const id = item.match(/^\*\*思考题\s*(\d+\.\d+)/)?.[1];
    if (id) appendixHints.set(id, 'hint-' + id);
  }
}
for (const [i, b] of sectionById.get('appendix-b')!.blocks.entries()) {
  if (b.kind === 'heading' && b.level === 4) {
    const id = b.text.match(/^思考题\s*(\d+\.\d+)/)?.[1];
    if (id) appendixProofs.set(id, b.anchor ?? 'block-' + i);
  }
}
export function hintId(item: string) {
  const id = questionMentions(item)[0]?.id;
  return id ? appendixHints.get(id) : undefined;
}
export function withRelations(s: Section): Section {
  const rel = deps.get(s.id);
  return rel ? { ...s, requires: [...rel.before], usedBy: [...rel.after] } : s;
}

export const studySections = sections.map(withRelations);
export const questionPosition = (s: Section) => {
  // 思考题保留在本节后半部分，不插到例题与它的解答之间。
  const i = s.blocks.findIndex(b => b.kind === 'exercise');
  if (i < 0) return s.blocks.length;
  return s.blocks[i - 1]?.kind === 'heading' ? i - 1 : i;
};

// 图 1.6(a) 反复出现在不同章。沿用每题的起始图和顶点编号。
export const petersenRoute = [
  { q:'1.3', tab:'数边', ask:'十个三岔路口，一共有几条街？', bridge:'把每条街想成一根绳。按路口数绳头、按街道数绳子，怎样让两张清单对上？' },
  { q:'2.39', tab:'距离', ask:'街道有十五条，最远却只走两步？', bridge:'每个点有三个出口。先去三个邻点，再从每处找两个新点，刚好能不能凑齐剩下六个点？' },
  { q:'3.35', tab:'一笔画', ask:'两步内能到任意地方，为什么不能一笔画？', bridge:'两点间找路只管能不能到。一笔画要把十五条街各走一遍，回想第 1 章每个路口有几个端口。' },
  { q:'4.28', tab:'割边集', ask:'要封几条街，才能把街区分开？', bridge:'一笔画失败是奇偶性在起作用。现在换个检查，封掉一两条路时还有没有绕行方案？' },
  { q:'5.23', tab:'配对', ask:'每个人都要有搭档，两组各五人怎么分？', bridge:'刚才封掉的是同点相接的街道。现在恰好反过来，选出的街道不能有公共端点，最好还能碰到每个人。' },
  { q:'6.14', tab:'投递', ask:'邮递员送遍所有街道并回到起点，最少走几段？', bridge:'第 3 章留下了十个奇度点，第 5 章找到了五对搭档。允许重复经过街道后，怎样把奇度点成对消掉？' },
  { q:'7.11', tab:'单行道', ask:'把街道改成单行，怎样留出回程？', bridge:'回到原来的十五条街。第 4 章知道没有桥，现在让内外两条环线各走一个方向，再给换乘通道装上箭头。' },
  { q:'8.2', tab:'选址', ask:'加油站设在街道中段，管到点和管到边差几座？', bridge:'先恢复双向通行。第 5 章的五对搭档保证每个路口都接上设站的街道。若只要求每条没设站的街道和一条设站街道相邻呢？' },
  { q:'9.1', tab:'边染色', ask:'每个路口只有三条街，为什么三天修不完？', bridge:'同一批施工的街道不能共用路口。这等于把十五条街拆成几组匹配。找到一个完美匹配，够不够拆出三个？' },
  { q:'10.1', tab:'平面性', ask:'移动路口，能消掉所有交叉吗？', bridge:'把第 5 章配好的每对搭档合成一个点，看五个新点之间还剩哪些边。这样就能从图的结构判断平面性。' },
];

export const studyRoutes = [
  { title: '一条路能不能绕开', text: '找回边，拆成块，再把「能否断开」改成「最少断几处」。', sections: ['2.1', '2.2', '4.1', '4.2', '7.5'] },
  { title: '从一笔画到邮递员', text: '先数奇度点。若必须绕行，就给奇点配对，再把重复路程算进总价。', sections: ['1.1', '3.3', '5.2', '6.3'] },
  { title: '从搭档到排赛程', text: '让每支队伍都能上场，再把一轮匹配当作一种颜色，拆完整张赛程。', sections: ['3.2', '5.1', '5.2', '8.1', '9.1'] },
  { title: '少走几站，还是少花路费', text: '先比较跳数和路费，再比较一棵树到各点的距离与全树总价。', sections: ['1.2', '2.3', '6.1', '6.2', '6.4'] },
  { title: '给地图安排颜色', text: '先找可以共用颜色的点，再把共边的面转换成相邻的点。', sections: ['1.4', '8.2', '9.2', '10.1', '10.2'] },
  { title: '把双向改成单行', text: '把箭头翻转，比较出入表、互相可达、单程距离和可通过的流量。', sections: ['1.2', '7.1', '7.2', '7.3', '7.4', '7.5'] },
];
