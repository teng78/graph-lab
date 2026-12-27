import { guideBySection } from '../../content/guides';
import { sectionById } from '../../content';
import { questions, type ThinkingQuestion } from '../../content/thinking';
import { resolveXref } from '../../content/xref';

// 一题指向一个有针对性的起始情形。打开后可以切换相邻例子。
export const questionCases: Record<string,[string, number]> = {};
function illustrate(demo:string, ids:string, choice=0) {
  for (const id of ids.split(' ')) {
    if (questionCases[id]) throw new Error('思考题重复绑定图解 '+id);
    questionCases[id]=[demo,choice];
  }
}
illustrate('1.1','1.6');
illustrate('journey','1.3');
illustrate('journey','6.14',1);
illustrate('journey','7.11',2);
illustrate('journey','8.2',3);
illustrate('allPairs','1.1 1.2 1.7 1.8 5.3 5.4',2);
illustrate('allPairs','1.4',4);
illustrate('subgraph','1.12 1.18 1.19');
illustrate('rename','1.13 1.14 1.16 1.17');
illustrate('bipartite','1.25 2.9',3);
illustrate('bipartite','3.18 3.19 3.20 3.37 3.46 5.5 5.26 8.5 8.22',1);
illustrate('cutStudy','2.6 4.2 4.5 4.25 4.36');
illustrate('cutStudy','3.7 4.26',1);
illustrate('cutStudy','2.23 4.3 4.18 4.20 4.22 4.29 4.31 4.33',2);
illustrate('cutStudy','4.19 4.23 4.30 4.34',3);
illustrate('cutStudy','4.24 4.35',4);
illustrate('leaves','3.10');
illustrate('treeColors','3.24 3.26',1);
illustrate('treeColors','9.4');
illustrate('forced','3.51');
illustrate('incidence','4.7 4.8 4.9 4.11 4.12 4.14');
illustrate('incidence','4.6 4.13',1);
illustrate('incidence','4.10',2);
illustrate('routes','4.37 4.38 4.39');
illustrate('routes','4.27 4.40',1);
illustrate('routes','4.41',2);
illustrate('3.3','4.4 5.27');
illustrate('3.4','3.45',2);
illustrate('3.4','3.52',1);
illustrate('5.1','5.12 5.21 5.24 5.29',2);
illustrate('hk','5.11 5.14 5.15 5.16');
illustrate('tutte','5.22 5.34');
illustrate('league','5.25 5.28 9.2 9.3 9.6');
illustrate('league','5.31 5.32',2);
illustrate('edgeSplit','9.7');
illustrate('edgeSplit','9.8',1);
illustrate('edgeSplit','9.11',2);
illustrate('edgeSplit','9.9 9.10',3);
illustrate('1.1','1.5',2);
illustrate('1.2','1.9 1.10 1.11',1);
illustrate('1.3','1.15 2.4 2.11');
illustrate('1.4','1.20 1.21 1.22 1.23 1.24 2.21 3.12');
illustrate('2.2','3.3 3.4 3.48');
illustrate('2.1','2.15 2.30 3.15');
illustrate('2.2','2.8 2.17 2.19 2.24 2.25 2.31');
illustrate('walk','2.1 2.2 2.35 3.1 3.2');
illustrate('powers','2.3 2.33 2.34 2.36 2.40');
illustrate('powers','2.7',2);
illustrate('blocks','2.10');
illustrate('blocks','2.20',1);
illustrate('blocks','2.28',2);
illustrate('blocks','3.17',3);
illustrate('radius','2.18 2.37 2.38 2.41 2.42');
illustrate('2.2','2.26 2.27',2);
illustrate('1.4','2.13 2.14');
illustrate('4.1','2.12 2.32',1);
illustrate('2.3','2.43 2.45 2.46 2.47');
illustrate('3.1','3.8 3.9 3.11 3.14',2);
illustrate('3.2','3.21 3.23 3.25 3.27 3.28',1);
illustrate('3.3','3.29 3.30 3.32 3.36 3.38',2);
illustrate('stitching','3.31 3.34 3.39');
illustrate('stitching','3.40 3.41',1);
illustrate('stitching','3.33',2);
illustrate('reduction','3.53');
illustrate('reduction','3.54',1);
illustrate('reduction','6.17 6.18',3);
illustrate('3.4','3.42 3.43 3.47 3.49 3.50');
illustrate('4.1','4.15 4.16',1);
illustrate('5.1','5.7 5.8 5.9 5.10 5.13 8.12 8.38');
illustrate('5.2','5.30');
illustrate('blossom','5.17 5.18 5.19 5.20');
illustrate('6.1','6.1 6.3 6.5');
illustrate('rebate','6.2 6.4');
illustrate('grow','6.6',2);
illustrate('grow','6.7 6.8 6.9 6.10');
illustrate('grow','6.11 6.12',1);
illustrate('6.3','6.13 6.15 6.16');
illustrate('approx','6.19');
illustrate('7.1','7.1 7.2',3);
illustrate('7.1','7.3 7.4 7.5');
illustrate('7.3','7.8 7.9 7.10 7.13 7.14 7.15');
illustrate('orientation','7.12 7.16');
illustrate('7.4','7.6 7.20');
illustrate('orientedPowers','7.7 7.19');
illustrate('tarjan','7.17 7.18');
illustrate('7.5','7.21 7.28');
illustrate('pathChoice','7.23',3);
illustrate('flowProof','7.24 7.27 7.29 7.32 7.33');
illustrate('flowProof','7.25 7.26',1);
illustrate('flowProof','7.22 7.30 7.31',2);
illustrate('flowProof','7.36',3);
illustrate('pathChoice','7.34',2);
illustrate('pathChoice','7.35');
illustrate('8.1','5.1 5.6 8.6 8.11 8.13');
illustrate('8.2','8.25 8.26 8.27 8.28 8.30 8.37');
illustrate('duality','8.1 8.17 8.19 8.29',3);
illustrate('duality','8.18',4);
illustrate('duality','8.3 8.7 8.8 8.9 8.10 8.14 8.31 8.32 8.33 8.34 8.35 8.36');
illustrate('duality','8.4',1);
illustrate('duality','8.20',2);
illustrate('invert','8.23 8.24');
illustrate('maximal','8.15 8.16 8.43 8.44');
illustrate('greedyIS','8.39 8.40 8.41 8.42');
illustrate('greedyDom','8.45 8.46');
illustrate('8.2','8.21',3);
illustrate('9.1','9.5');
illustrate('9.1','9.12 9.13 9.14 9.17 9.19 9.20',1);
illustrate('9.1','9.15 9.16 9.18');
illustrate('palette','9.22 9.23');
illustrate('palette','9.26',1);
illustrate('palette','9.27',2);
illustrate('palette','9.28',3);
illustrate('palette','9.24 9.29',4);
illustrate('3.2','9.25');
illustrate('9.2','9.30 9.31 9.32',1);
illustrate('10.1','10.2 10.6 10.7 10.13 10.18 10.19 10.20 10.21',1);
illustrate('10.1','10.4 10.30',2);
illustrate('petersenMore','3.35');
illustrate('petersenMore','9.21',1);
illustrate('petersenMore','9.1',2);
illustrate('petersenMore','10.1',3);
illustrate('petersenMore','10.22',4);
illustrate('dual','10.3 10.31',2);
illustrate('dual','10.8 10.9 10.10 10.32',3);
illustrate('dual','10.5 10.11 10.15 10.16 10.34 10.38');
illustrate('10.2','10.12 10.17 10.33 10.35');
illustrate('10.2','10.36 10.37',1);
illustrate('4.1','10.14 10.26');
illustrate('dmp','10.23 10.24 10.25 10.27 10.28 10.29',1);
illustrate('kempe','10.39',1);

illustrate('petersen','2.5 2.29 3.13');
illustrate('petersen','2.44',1);
illustrate('petersen','2.16 4.1 4.17 4.21',2);
illustrate('petersen','2.22 4.28 4.32',3);
illustrate('petersen','2.39',4);
illustrate('petersen','3.5 3.6 3.16 3.22 3.44',5);
illustrate('petersen','5.2 5.23 5.33',6);

export const companion:Record<string,[string, number?]> = {
  'def-complete-graph':['allPairs',3], 'def-subgraph':['subgraph'],
  'thm-3-1':['3.1',1], 'def-bipartite':['bipartite',2],
  'thm-4-1':['incidence'], 'thm-4-2':['incidence',2], 'thm-4-3':['incidence',1], 'thm-4-4':['4.1'],
  'cor-4-1':['routes',1], 'cor-4-2':['routes'], 'thm-5-2':['5.1',2],
  'def-post-walk':['6.3'], 'def-tsp':['nearest'],
  'thm-7-2':['7.3',1], 'thm-7-4-triangle':['7.4'], 'lem-7-4':['flowProof',2],
  'cor-7-2':['flowProof',2], 'thm-7-8':['flowProof',3],
  'thm-9-1-konig':['league',2], 'thm-9-1-vizing':['petersenMore',2],
  'thm-9-2-6':['palette',3], 'thm-9-2-degeneracy':['palette',4],
  'cor-10-1':['dual',3], 'cor-10-2':['petersenMore',3],
  'def-graph':['allPairs',2],'def-order-size':['allPairs'],'def-degree-sequence':['allPairs',4],
  'cor-1-1':['allPairs',4], 'thm-1-1-bound':['allPairs',2], 'def-adjacency-list':['1.2'],
  'def-induced':['subgraph'], 'thm-1-2':['rename'], 'def-union-intersection':['bipartite',3],
  'def-closed-walk':['walk',2], 'def-girth':['petersen',5], 'def-odd-cycle':['3.2',1], 'thm-3-4':['3.2',2],
  'thm-3-10':['3.4',2], 'cor-3-3':['3.4',1], 'thm-4-9':['petersen',5],
  'def-vertex-cut':['cutStudy',2], 'def-edge-cut':['cutStudy',5], 'def-edge-connectivity':['cutStudy',3],
  'thm-4-6':['cutStudy',5], 'thm-4-7':['routes',2], 'lem-augment':['5.1'],'algo-4-2':['routes',2],
  'def-matching':['8.1'], 'def-perfect-matching':['petersen',6],
  'algo-3-2-fleury':['stitching'], 'algo-3-3-hierholzer':['stitching',1],
  'def-weighted-graph':['6.1'],'prop-6-1-dist-triangle':['rebate'],'prop-6-2-cut-cycle':['grow'],
  'thm-6-2':['grow'],'thm-6-3':['grow',1],'algo-6-2':['grow'],'algo-6-3':['grow',1],
  'def-min-weight-matching':['approx'],'lemma-6-1':['6.3'],'def-approx-ratio':['nearest'],
  'thm-6-5':['nearest'],'lemma-6-2':['approx'],'lemma-6-3':['approx'],'lemma-6-4':['approx'],
  'lemma-6-5':['approx',1],'algo-6-5':['nearest'],'algo-6-6':['approx'],
  'algo-5-3':['hk'],'algo-5-4':['hk'],'algo-5-5':['hk'],'thm-5-3':['hk'],'thm-5-4':['hk'],
  'thm-5-6':['tutte'],'algo-5-2-perfect':['tutte',1],
  'def-9-1-class':['league'], 'thm-9-1-dcec':['edgeSplit',2], 'thm-9-1-mg':['9.1',1], 'thm-9-2-5':['9.2',1],
  'cor-3-1':['stitching'],'thm-3-6':['stitching'],'cor-3-2':['stitching'],
  'thm-3-7':['stitching',1],'thm-3-8':['stitching',1],
  'thm-7-3':['orientation'],'lemma-7-1':['orientation'],'lemma-7-2':['orientation'],'algo-7-1':['orientation'],
  'thm-7-6':['flowProof'],'def-integer-flow':['flowProof',3],'algo-7-4-ff':['flowProof'],
  'def-7-1-digraph':['7.1'], 'def-7-1-arc':['7.1'], 'def-7-1-simple':['7.1',3],
  'def-7-1-inverse':['7.1',2], 'def-7-1-order':['7.1'], 'def-7-1-complete':['7.1',3],
  'thm-7-1':['7.1'], 'cor-7-1':['7.1'], 'def-7-1-seq':['7.2'], 'def-7-1-underlying':['7.1'],
  'def-7-2-incmatrix':['7.2'], 'thm-7-2-matrix-props':['7.2',3], 'algo-7-1-degrees':['7.2'],
  'def-degree':['1.1'], 'def-multi-loop':['1.2',2], 'thm-1-1':['1.1',2],
  'def-adjacency-matrix':['1.2'], 'def-incidence-matrix':['1.2',1], 'def-isomorphism':['1.3'],
  'thm-iso-necessary':['1.3',1], 'def-complement':['1.4'], 'def-delete':['1.1',2],
  'def-walk':['walk'], 'def-connected':['powers',3], 'def-component':['1.3',1], 'def-cut-vertex':['2.2'], 'def-bridge':['2.2',2],
  'thm-2-1':['walk'], 'thm-2-2':['2.1'], 'thm-2-3':['blocks',1], 'thm-2-4':['blocks',2],
  'def-distance':['powers'], 'def-eccentricity':['radius'], 'def-radius-diameter':['radius'],
  'thm-2-6':['4.1',1], 'lemma-2-1':['2.1'], 'thm-2-8':['2.3'], 'lemma-2-2':['2.3'], 'lemma-2-3':['2.3'], 'lemma-2-4':['2.3'],
  'thm-2-5':['2.2'], 'thm-2-7':['radius'], 'thm-2-9':['2.3'],
  'def-tree':['3.1'], 'thm-3-2':['3.1',2], 'thm-3-3':['3.2',1],
  'def-euler':['3.3'], 'thm-3-5':['3.3',2], 'def-hamiltonian':['3.4'], 'thm-3-9':['forced'],
  'def-block':['incidence',1], 'thm-4-5':['4.1',1], 'def-vertex-connectivity':['4.2'], 'thm-4-8':['routes'],
  'def-alternating-path':['5.1'], 'thm-5-1':['5.1',2], 'thm-5-5':['5.2'],
  'def-weighted-length':['6.1'], 'thm-6-1':['6.1'], 'def-mst':['6.2'], 'thm-6-4':['6.3'],
  'def-delta-tsp':['6.4',1], 'thm-6-6':['approx'],
  'def-7-1-degree':['7.1'], 'def-7-2-adjmatrix':['7.2'], 'def-7-3-strong':['7.3'],
  'def-7-3-condensation':['7.3'], 'def-directed-distance':['7.4',2], 'def-residual-network':['flowProof',1],
  'def-augmenting-path':['flowProof'], 'thm-7-7':['flowProof'],
  'algo-7-2':['tarjan'], 'algo-7-3':['tarjan'], 'thm-7-4':['tarjan'], 'thm-7-5':['tarjan',2],
  'def-7-3-walk':['orientedPowers'], 'def-7-3-closed':['orientedPowers'],
  'def-7-3-weak':['7.3'], 'def-7-3-component':['7.3'], 'def-7-2-adjlist':['7.2'],
  'def-flow-network':['7.5'], 'def-feasible-flow':['7.5'], 'def-flow-value':['flowProof',2], 'def-source-sink-cut':['flowProof',2],
  'def-edge-independent':['8.1'], 'def-edge-cover':['8.1',1], 'def-edge-dominating':['8.1'],
  'def-vertex-independent':['8.2',2], 'def-vertex-cover':['8.2',1], 'def-vertex-dominating':['8.2',3],
  'thm-8-1':['duality'],'thm-8-2':['duality'],'cor-8-1':['duality'],'thm-8-3':['maximal'],'thm-8-4':['maximal'],
  'thm-8-5':['duality',2],'thm-8-6':['maximal'],'thm-8-7':['maximal'],'cor-8-2':['maximal'],
  'algo-8-1':['duality',2],'algo-8-2':['maximal'],'algo-8-3':['greedyIS'],'algo-8-4':['maximal'],'algo-8-5':['greedyDom'],
  'thm-8-8':['invert'], 'thm-8-9':['duality'], 'thm-8-10':['duality',3], 'thm-8-11':['duality',1],
  'thm-8-12':['duality',2], 'thm-8-13':['duality'], 'thm-8-14':['duality',2], 'thm-8-15':['duality'], 'thm-8-16':['5.1'],
  'thm-8-17':['greedyIS'], 'thm-8-18':['greedyIS'], 'thm-8-19':['greedyIS'], 'thm-8-20':['maximal'],
  'thm-8-21':['maximal',1], 'thm-8-22':['greedyDom'], 'thm-8-23':['greedyDom'],
  'def-9-1-edge-coloring':['9.1'], 'def-9-1-euler-partition':['edgeSplit',3], 'def-9-1-fan':['9.1',1],
  'algo-9-1-mg':['9.1',1], 'algo-9-1-dcec':['edgeSplit',2], 'algo-9-1-euler':['edgeSplit',3],
  'algo-9-1-mdmatching':['edgeSplit'], 'def-9-2-vertex-coloring':['9.2',1], 'thm-9-2-7':['9.2'],
  'def-planar':['10.1'], 'def-face':['10.2'], 'def-face-length':['10.2',2], 'thm-10-2':['10.2',1],
  'thm-10-4':['10.1',2], 'def-dual':['10.2',1], 'thm-dual-basic':['10.2',2], 'def-face-coloring':['10.2'],
  'thm-10-1':['dual',3],'def-face-boundary':['dual'], 'def-maximal-planar':['10.1',1], 'thm-10-3':['10.1',1],
  'thm-10-5':['petersenMore',4],'def-fragment':['dmp'],'algo-10-1':['dmp',1], 'thm-10-6':['dmp',2],
  'thm-10-7':['10.2',1], 'thm-10-8':['kempe',1],'thm-10-9':['10.2',1],'thm-10-10':['10.1',1],
};
export const algorithmLab:Record<string,string> = {
  'algo-5-2-perfect':'lab-5-2-tutte',
  'algo-7-1':'lab-7-3-bridge','algo-10-1':'lab-10-1-planarity',
  'algo-2-2':'lab-2-2-trace','algo-2-1-df':'lab-2-1-forest',
  'algo-5-1':'lab-5-1-bipartite','algo-5-2':'lab-5-1-augment','algo-5-3':'lab-5-1-bipartite',
  'algo-6-2':'lab-6-2-prim','algo-6-3':'lab-6-2-guess','algo-6-5':'lab-6-4-guess',
  'algo-8-3':'lab-8-2-greedy-is','algo-8-4':'lab-8-2-greedy-vc','algo-8-5':'lab-8-2-greedy-dom',
  'algo-8-2':'lab-8-1-maximal','algo-9-1-mdmatching':'lab-9-1-matching','algo-10-2':'lab-10-2-facecolor',
};

// 在题库构建一次反向索引，让讲义中的术语直接通往使用它的思考题。
const reverse = new Map<string, ThinkingQuestion[]>();
for(const q of questions) {
  for(const id of q.related ?? []) {
    const linked=reverse.get(id) ?? [];
    linked.push(q);
    reverse.set(id,linked);
  }
}
export function blockHelp(id:string,sectionId:string,algorithm=false) {
  const section=sectionById.get(sectionId);
  if(!section||section.chapter>10) return null;
  const match=companion[id] ?? (algorithm ? [section.number,0] as [string,number] : null);
  const guide=guideBySection.get(section.number)!;
  const lab=algorithm?resolveXref(algorithmLab[id]??guide.lab):null;
  const links=(reverse.get(id)??[]).slice(0,3);
  if(!match&&!lab&&!links.length)return null;
  return {match,lab,links};
}
