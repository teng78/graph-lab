// 只记录固定示例。Python 回调 line 表示执行这一行之前，return 表示正在离开这一层。
export type Values = Record<string,string>;
export type TraceRow = [number,string[],Record<string,string|null>,string?];
export interface PythonTrace {
  question:string;
  call:string;
  takeaway:string;
  steps:TraceRow[];
  end:number;
  digest:string;
  result:string;
}

// 每个例子选一至三个重点变量，给学习者一个不必从头单步到尾的入口。
export const watches:Record<string,Record<string,string>>={
  '2-1':{order:'发现顺序',visited:'已访问集合'},
  '2-1-df':{time:'时钟',f:'退出时刻',back_edges:'回边'},
  '2-2':{low:'最早能返回的位置',is_cut:'割点标志',d:'发现时刻'},
  '2-3':{q:'待处理的队列',dist:'距离表',order:'发现顺序'},
  '3-1-tree':{branches:'分支数',visited:'已访问集合'},
  '3-1-dfsbpt':{same:'两侧划分',conflict:'冲突点对'},
  '3-2-fleury':{out_v:'经过的点',remaining:'剩余边号',br:'当前的桥'},
  '3-3-hierholzer':{t_v:'拼接后的路线',remaining:'剩余边号',cur:'当前点'},
  '3-4-ham':{path:'正在尝试的路',failed:'已知的失败状态'},
  '4-1':{S:'边栈',blocks:'已输出的块',low:'最早能返回的位置'},
  '4-2':{flow:'总流量',aug:'本轮增量',arcs:'拆点后的弧'},
  '5-1':{match:'配对表',path:'探索中的交错路',M:'匹配边'},
  '5-2':{path:'探索中的交错路',need_m:'下一条是否必须匹配'},
  '5-3':{rounds:'成功的轮次',match:'配对表',dist:'层次'},
  '5-4':{Q:'队列',dist:'初始层次'},
  '5-5':{Q:'队列',Yp:'首批可达的自由右点',dist:'层次'},
  '5-2-perfect':{mask:'未决顶点的掩码',best:'当前最优配对数'},
  '6-1':{dist:'暂定距离',heap:'候选堆',parent:'最短路前驱'},
  '6-2':{tree:'已收的树边',mw:'接入代价',parent:'接入点'},
  '6-3':{T:'已收的树边',p:'并查集父指针'},
  '6-4':{odd:'奇度点',dup:'额外复制的边',circuit:'欧拉闭迹'},
  '6-5':{tour:'周游顺序',left:'未访问点'},
  '6-6':{T:'树边',odd:'奇度点',H:'抄近道后的周游'},
  '7-1-degrees':{indeg:'按顶点排列的入度',outdeg:'按顶点排列的出度'},
  '7-2-convert':{out:'出邻点表',inn:'入邻点表'},
  '7-1':{tree:'向下的树边',back:'向上的回边'},
  '7-2':{comps:'已输出的分支',stack:'尚未分组的点'},
  '7-3':{low:'低链接值',stack:'分量栈',in_stack:'是否还在栈上'},
  '7-4-bfs':{dist:'有向距离',order:'发现顺序'},
  '7-4-ff':{r2:'当前弧的可用增量',f:'原弧流量',path:'增广路'},
  '8-1':{I:'匹配',C:'边覆盖',match:'配对表'},
  '8-2':{I:'已选匹配边',saturated:'已占用的端点'},
  '8-3':{I:'已选独立集',alive:'仍可选的点'},
  '8-4':{I:'极大匹配',C:'点覆盖'},
  '8-5':{D:'已选支配集',alive:'剩余顶点',deg:'剩余图的度'},
  '9-1-dcec':{col:'边的色号',E1:'奇数位边',E2:'偶数位边'},
  '9-1-mdmatching':{M:'合成的匹配',M1:'第一份匹配',M2:'第二份匹配'},
  '9-1-euler':{trail:'当前迹',alive:'剩余边号',parts:'已经分出的迹'},
  '9-1-mg':{col:'边的色号',fan:'当前扇',cl:'扇末端的缺色'},
  '9-2-greedy':{vc:'已有颜色',used:'已被邻点占用的色号',c:'尝试的色号'},
  '10-1':{trace:'片段的放置记录',rot:'旋转顺序',faces:'当前面'},
  '10-2':{faces:'已找到的面',dual:'对偶边',color:'面色号'},
};

export function track(steps:TraceRow[]){
  const values:Values={};
  const latest:Values={};
  const changes:Record<string,number[]>={};
  const states=steps.map(([, ,delta],i)=>{
    for(const [key,value] of Object.entries(delta)){
      if(value===null)delete values[key];
      else{
        values[key]=value;
        if(latest[key]!==value){
          (changes[key]??=[]).push(i);
          latest[key]=value;
        }
      }
    }
    return {...values};
  });
  return {states,changes};
}

export function pythonAnchor(id:string){
  return id.startsWith('algo-') && watches[id.slice(5)] ? 'python-'+id.slice(5) : undefined;
}

export function exampleSource(source:string,trace:PythonTrace){
  // 终端编码设置与函数无关，在 Notebook 等没有 reconfigure 的环境里也可运行。
  return source.split('\n').slice(0,trace.end).map(line=>line.startsWith('sys.stdout.reconfigure(')?'':line)
    .join('\n')+'\n\n'+trace.call+'\n';
}
