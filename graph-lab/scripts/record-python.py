"""开发时录制课程内的 Python 函数。只使用版本库中的讲义和这里列出的固定小例子。"""
import ast
import hashlib
import json
import re
import sys

from collections import deque
from types import ModuleType


CASES = {}


def example(key, question, setup, call, check, takeaway):
    CASES['algo-' + key] = (question, setup, call, check, takeaway)


path = "adj = {'1':['2'], '2':['1','3'], '3':['2','4'], '4':['3']}"
root = "adj = {'1':['2','3'], '2':['1','4'], '3':['1'], '4':['2']}"
bow = "adj = {1:[2,3], 2:[1,3], 3:[1,2,4,5], 4:[3,5], 5:[3,4]}"
triangle = "V = [1,2,3]\nE = [(1,2),(2,3),(1,3)]"
kite = "V = [1,2,3,4]\nE = [(1,2),(2,3),(3,1),(1,4)]"
left = "adj = {'A':['1','2'], 'B':['1'], '1':['A','B'], '2':['A']}\nX = ['A','B']"
weighted = "adj = {'A':[('B',2),('C',9)], 'B':[('A',2),('C',2)], 'C':[('A',9),('B',2)]}"
square = "W = [[0,1,2,1],[1,0,1,2],[2,1,0,1],[1,2,1,0]]"
directed = "adj = {'1':['2'], '2':['1','3'], '3':['4'], '4':['3']}"
six = "adj = [[1,2,3],[0,4,5],[0],[0],[1],[1]]"
four = "E = [(1,2),(0,1),(2,3)]"
cycle = "E = [(0,2),(0,3),(1,2),(1,3)]"
banks = "E = [(0,2),(0,3),(0,4),(1,2),(1,3)]\nX = [0,1]\nY = [2,3,4]"

example('2-1','同一张四点图，为什么 4 先于 3 被访问？',root,"dfs(adj,'1')",
        "ans[1] == ['1','2','4','3']", '进入 2 的递归调用以后，要先搜完 2 的子树，才能回到 1 查看 3。')
example('2-1-df','第一个分支结束，孤立点还有时间戳吗？',
        "adj = {'1':['2','3'], '2':['1','3'], '3':['1','2'], '4':[]}",'dfs_forest(adj)',
        "ans[2]['4'] == 8 and len(ans[-1]) == 1", '第一次 DFS 只走到前三点。外层循环会以 4 为新根，进入和退出各记一次时间。')
example('2-2','两个三角形共用 3，等号为何也能判割点？',bow,'cut_vertices(adj)',
        'ans[0] == [3] and ans[2][4] == ans[1][3]', '右圈能回到 3，却绕不过 3 去更早的顶点。low[4] 等于 d[3]，从 3 删点就会断开。')
example('2-3','为什么同样从 1 出发，这回 3 先于 4？',root,"bfs(adj,'1')",
        "ans[0] == ['1','2','3','4'] and ans[1]['4'] == 2", '队尾增添 4 时，3 已在前面排队。BFS 先处理完同层的点。')
example('3-1-tree','四个点、三条边，可能不是树吗？',
        "V = [1,2,3,4]\nE = [(1,2),(2,3),(3,1)]",'is_tree(V,E)',
        'not ans[0] and ans[1] == 2','三角形旁有一个孤立点。边数符合要求，搜索却需要两个根。')
example('3-1-dfsbpt','三角形哪一步出现同队冲突？',triangle,'dfsbpt(V,E,1)',
        'not ans[0] and ans[-1] is not None','看 samePart。沿两条边换两次队，第三条边把同队的两人直接连上了。')
example('3-2-fleury','走一笔画时，为什么不能先走 1–4？',kite,'fleury(V,E)',
        'len(ans[1]) == 4 and sorted(ans[1]) == [0,1,2,3]','追踪 remaining 里的边号。还有别的选择时先绕三角形，留到最后才走桥。')
example('3-3-hierholzer','从三角形出发，怎样把第二圈拼进来？',
        "V = [1,2,3,4,5]\nE = [(1,2),(2,3),(3,1),(3,4),(4,5),(5,3)]",'hierholzer(V,E)',
        'len(ans[1]) == 6 and len(set(ans[1])) == 6','顶点可以经过多次。对照返回的点序列和边号序列，六条边各出现一次。')
example('3-4-ham','有一片叶子的图能把所有点串成圈吗？',kite,'hamiltonian_cycle(V,E)',
        'ans[0] == False','试完一条路而不能闭合，程序就撤销末点。记忆表只记尝试完毕且确认无解的状态。')
example('4-1','把割点 3 当作 DFS 根，栈中最后还剩什么？',bow,'dfsblk(adj,3)',
        'sorted(map(len,ans)) == [3,3]','根的第一个孩子返回时不满足两孩子判据。最后不能漏掉栈中那一组三条边。')
example('4-2','把路 0–1–2 的中间站拆开，最多通过几条内部不交的路？',
        "E = [(0,1),(1,2)]",'min_vertex_cut(3,E,0,2)','ans == 1',
        '内部站点 1 拆成两个端口，中间只有一个单位容量。无论接入、离开多宽，都过不了第二份流。')
example('5-1','A 抢先选了 1，怎样让 B 也找到搭档？',left,'hungarian(adj,X)',
        'len(ans) == 2','先让 A 改配 2，再让 B 接手 1。交错路的翻转把一对变成了两对。')
example('5-2','已有 A–1，DFS 如何找到更长的换岗路线？',
        left+"\nmatch = {'A':'1','1':'A','B':None,'2':None}","dfsap(adj,'B',match,set(),[],False)",
        "ans == ['B','1','A','2']",'need_m 每深入一层都翻转。第一条边未匹配，第二条已匹配，第三条又是未匹配边。')
example('5-3','一次找最短增广路，是否还要再做一轮？',left,'hopcroft_karp(adj,X)',
        'len(ans[0]) == 2','每轮只尝试最短的增广路。已匹配和未匹配的边一换，下一轮就要重新分层。')
example('5-4','左边已有一人配对，队列里还剩谁？',
        left+"\nmatch = {'A':'1','1':'A','B':None,'2':None}","hk_init(adj,X,match)",
        "ans[0] == ['B'] and ans[2]['B'] == 0",'只有未匹配的左侧点 B 距离为 0。其他点的 −1 表示尚未到达。')
example('5-5','交错 BFS 要走几步才遇到自由的右点？',
        left+"\nmatch = {'A':'1','1':'A','B':None,'2':None}\nQ = ['B']\nseen = {v:v=='B' for v in adj}\nd = {v:0 if v=='B' else -1 for v in adj}",
        'hk_bfs(adj,match,Q,seen,d)',"ans == (['2'],3)",'B → 1 → A → 2 按未配、已配、未配的顺序交替。首次发现的自由右点在第 3 层。')
example('5-2-perfect','用一个整数记录四个点的去留，能把它们配齐吗？',path,'has_perfect_matching(adj)',
        'ans is True','掩码的四个二进制位对应四个点。递归比较漏掉当前点和把它配给邻居两种情况，最后恰好能配两对。')
example('6-1','A 到 C 的暂定费为何从 9 降到 4？',weighted,"dijkstra(adj,'A')",
        "ans[0]['C'] == 4 and ans[1]['C'] == 'B'",'B 先被确定。经过 B 的费用 2 + 2 更低，C 的前驱也同步改为 B。')
example('6-2','从 A 生长一棵树，如何让高价边留在堆里？',weighted,"prim(adj,'A')",
        'ans[1] == 4','先接 AB，再从已经长好的树向外挑 BC。AC 的两端都在树里后，就不能再选。')
example('6-3','同一个三角形，按边价排序时怎样避免圈？',
        "E = [('A','B',2),('A','C',9),('B','C',2)]","kruskal(E,['A','B','C'])",
        'ans[1] == 4','看 p 和 size。AB、BC 已经把三点并成一组，再取 AC 就会闭合成圈。')
example('6-4','邮递员在三点路上需要重复哪些路段？',
        "E = [(0,1,1),(1,2,2)]",'chinese_postman(3,E)',
        'len(ans[0]) == 5 and ans[0][0] == ans[0][-1]','两端都是奇度点。连接它们的唯一路径要复制一次，才有闭合的欧拉行程。')
example('6-5','正方形顶点有两位等近的邻居，先选谁？',square,'nearest_neighbor(4,W,0)',
        'ans[1] == 4 and ans[0][1] == 1','程序把编号放在排序键的第二位。同价时先取较小编号，最后别忘了回起点。')
example('6-6','树、奇点配对、欧拉行程和抄近道，哪一步得到周游？',
        square+'\nE = [(i,j) for i in range(4) for j in range(i+1,4)]','christofides(4,W,E)',
        'len(ans[-1]) == 5 and len(set(ans[-1])) == 4','奇点配对让每个点都变成偶度。取欧拉行程后，跳过反复到达的点，最后回到起点。')
example('7-1-degrees','行和、列和能分别读出什么？',
        'A = [[0,1,1],[1,0,1],[0,0,0]]','degree_sequences(A)',
        'ans[:2] == ([2,1,1],[2,2,0])','每条弧在起点行贡献一次，又在终点列贡献一次，所以入度和、出度和都等于 4。')
example('7-2-convert','一格 1 要登记到哪两张名单？',
        "A = [[0,1,1],[0,0,1],[1,0,0]]","matrix_to_lists(A,['a','b','c'])",
        "len(ans[0]) == len(ans[1]) == 3",'扫描第 i 行第 j 列时，把 j 放进 i 的出邻点表，把 i 放进 j 的入邻点表。')
example('7-1','给三角形全部单向通行，怎样还能回到起点？',triangle,'strong_orientation(V,E,1)',
        'len(ans[0]) == 3 and len(ans[2]) == 1','树边负责从根走向后代，最后一条回边提供返程。')
example('7-2','两个有向双环之间只有一条单向通道，会弹出几组？',directed,"tarjan_scc(adj,list(adj))",
        'sorted(sorted(c) for c in ans[0]) == [["1","2"],["3","4"]]','后面的一组先弹出。存在从前一组到后一组的箭头，并不足以让两组互相到达。')
example('7-3','走到一个已经出栈的邻点，low 还要更新吗？',directed,"tarjan_scc(adj,['3','4','1','2'])",
        'sorted(sorted(c) for c in ans[0]) == [["1","2"],["3","4"]]','先从 3 出发完成一组。后来再走 2→3，3 已经不在分量栈内，不能据此下调 low。')
example('7-4-bfs','从 3 出发，指向它的弧能倒着走吗？',directed,"directed_bfs(adj,'3')",
        "ans == (['3','4'],{'3':0,'4':1})",'只能沿出弧扩展。3、4 互相到达，却没有一条回到 1、2 的有向路。')
example('7-4-ff','换一条增广路后，r2 每一段都要重新取多少？',
        "V = ['s','A','B','1','2','t']\ncap = {('s','B'):1,('s','A'):1,('A','2'):1,('A','1'):1,('B','1'):1,('1','t'):1,('2','t'):1}",
        "ford_fulkerson(V,cap,'s','t')","ans[0] == 2 and ans[1]['A','1']==0 and ans[1]['A','2']==1",'第一轮 A 配 1，第二轮撤销这对，再让 A 配 2。r2 在撤销后变成 0，走到下一段又重取 1，最终两人都有位置。')
example('8-1','四点路的最小边覆盖会用几条边？','adj = [[1],[0,2],[1,3],[2]]','min_edge_cover(4,adj)',
        'len(ans[0]) == 2','先找一份最大匹配，它已经照顾全部四个点。这里覆边数量等于顶点数减去匹配数。')
example('8-2','先看中间的边，极大匹配会比最大匹配小吗？',four,'maximal_matching(4,E)',
        'len(ans) == 1','中间一条边占用两个端点，两头都不能再加。换成两头的边却可以选两条。')
example('8-3','在双星树上先取哪片叶子？',six,'greedy_independent_set(6,adj)',
        'len(ans) == 4','每次取剩余度最小的点，再去掉它和邻点。运行结束选出的四点互不相邻。')
example('8-4','一条极大匹配边怎样给出点覆盖？',four,'greedy_vertex_cover(4,E)',
        'ans == ([1,2],[(1,2)])','把每条匹配边两端都收入覆盖集。若仍有两端都未覆盖的边，它本来就能继续加入匹配。')
example('8-5','先选一个中心，另一个中心为何不能再选？',
        'adj = [[1,2,3,4],[0,5,6,7],[0],[0],[0],[1],[1],[1]]','greedy_dominating_set(8,adj)',
        'len(ans) == 4','第一次把邻点也从候选范围内删除，第二个中心一同消失。留下三片孤叶，只能逐片补选。')
example('9-1-dcec','最大度为 3 时，分治怎样恰好用三种色？',banks,'dcec(5,E,X,Y)',
        'len(ans) == 5 and len(set(ans.values())) == 3','先给饱和最高度点的匹配单独一色，再交替拆分剩余迹。两个子问题分别用新色号。')
example('9-1-mdmatching','两侧各有一个最高度点，怎样用一条边同时照顾它们？',
        "E = [(0,2),(0,3),(1,2)]","md_matching(4,E,range(3),[0,1],[2,3])",
        'ans == {0}','检查集合中的边号。一份合格匹配必须覆盖原图的 0 和 2 两点，其他点允许轮空。')
example('9-1-euler','把四条边分成欧拉迹，何时停止？',cycle,'euler_partition(4,E,range(4))',
        'sum(map(len,ans)) == 4','所有点都是偶度，走完四条边回到起点。闭迹为偶长，首尾恰好能分到不同组。')
example('9-1-mg','三角形的三条边为什么要用三种颜色？','E = [(0,1),(1,2),(2,0)]','misra_gries(3,E)',
        'len(ans) == 3 and len(set(ans)) == 3','三条边两两相交，三种色缺一不可。依次观察建扇、翻转、旋转和给空边补色。')
example('9-2-greedy','先染四点路两端，最后会多用几色？',path,"greedy_vertex_coloring(adj,['1','4','2','3'])",
        'ans[1] == 3','1、4 各拿色 1，2 只能用色 2。轮到 3 时，左右邻点已经把 1、2 同时占住，只能新增色 3。')
example('10-1','四边形加一条对角线，片段怎样放进已有的面？',
        "adj = {1:[2,3,4],2:[1,3],3:[1,2,4],4:[1,3]}",'dmp(adj)',
        'ans[0] == True','先找一个圈，再处理仍未嵌入的片段。每次插入后都要重算面边界和其余片段的可选面。')
example('10-2','在三角形外接一座桥，对偶图为什么出现自环？',
        'rot = {1:[2,4,3],2:[1,3],3:[1,2],4:[1]}\nf = faces_from_rotation(rot)\nd = dual_edges(f)',
        '(face_chromatic_number(f,d), face_chromatic_number(f,d,map_rule=True))',
        'ans[0] is None and ans[1][0] == 2','桥两侧仍是同一个面。要求每条边两侧都异色时无解，只要求不同相邻面异色时用两色即可。')


def value_text(value):
    # 生成的数据不能依赖内存地址。保留 Python 的索引、引号和容器类型。
    if isinstance(value, deque):
        return 'deque(' + repr(list(value)) + ')'
    if re.search(r' at 0x[0-9a-f]+>', repr(value)):
        return None
    return repr(value)


def capture(key, source):
    question, setup, expression, check, takeaway = CASES[key]
    module = ast.parse(source)
    nodes = [node for node in module.body if isinstance(node, (ast.ImportFrom, ast.Import, ast.FunctionDef))]
    # 沿用讲义函数的原始行号。原页面的测试用例、打印和命令行设置不在本次录制中执行。
    for node in nodes:
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            mod = node.module if isinstance(node, ast.ImportFrom) else node.names[0].name
            if mod not in ('sys', 'collections', 'functools', 'heapq', 'itertools'):
                raise ValueError('请先核对新模块 ' + mod)
    end = max(n.end_lineno for n in nodes)
    implementation = ast.Module(body=nodes, type_ignores=[])
    scope = {}
    exec(compile(implementation, 'lesson.py', 'exec'), scope)
    script = setup + '\nans = ' + expression + '\nprint(ans)'
    steps, stack, previous = [], [], {}

    def observe(frame, event, arg):
        if frame.f_code.co_filename != 'lesson.py' or frame.f_code.co_name.startswith('<'):
            return None
        if event == 'call':
            stack.append(frame.f_code.co_name)
        elif event in ('line', 'return'):
            if len(steps)>5000:
                raise RuntimeError('示例过长')
            state = {}
            for k,v in frame.f_locals.items():
                if k.startswith('.') or callable(v) or isinstance(v,ModuleType):
                    continue
                text = value_text(v)
                if text is not None:
                    state[k]=text
            changed = {k:v for k,v in state.items() if previous.get(k)!=v}
            for k in previous:
                if k not in state:
                    changed[k] = None
            previous.clear()
            previous.update(state)
            step = [frame.f_lineno, list(stack), changed]
            if event == 'return':
                step.append(value_text(arg))
                stack.pop()
            steps.append(step)
        return observe

    try:
        sys.settrace(observe)
        exec(setup + '\nans = ' + expression, scope)
    finally:
        sys.settrace(None)
    result = value_text(scope['ans'])
    if not eval(check,scope):
        raise AssertionError(check+' 实际结果 '+str(result))
    if not steps or stack:
        raise ValueError('轨迹为空或未返回')
    # 检查可复制代码使用与展示完全相同的函数行及调用。
    copied = '\n'.join(source.splitlines()[:end])
    copied = '\n'.join(s if not s.startswith('sys.stdout.reconfigure(') else '' for s in copied.splitlines())
    verification = {}
    exec(copied + '\n\n' + script.rsplit('\n',1)[0],verification)
    assert value_text(verification['ans']) == result
    return dict(question=question, takeaway=takeaway, call=script, result=result,
                end=end, digest=hashlib.sha256(source.encode('utf-8')).hexdigest(), steps=steps)


if __name__ == '__main__':
    cases = json.load(sys.stdin)
    if set(cases) != set(CASES):
        raise RuntimeError('示例与正文不一致 '+str(set(cases)^set(CASES)))
    records={}
    for key,source in cases.items():
        try:
            records[key]=capture(key,source)
        except Exception as exc:
            import traceback
            print(key,traceback.format_exc(),file=sys.stderr)
    if len(records)!=len(cases):
        raise SystemExit(1)
    json.dump(records,sys.stdout,ensure_ascii=False,separators=(',',':'))
