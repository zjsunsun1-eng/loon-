import json, subprocess, pathlib
q=str(pathlib.Path(__file__).with_name('profile-me.jq'))
active=['2026微博之夜','微博年度推荐','跨年电影愿','任务中心','双旦礼遇季','电竞暖冬宠粉季']
def f(x):
    return json.loads(subprocess.check_output(['jq','-c','-f',q],input=json.dumps(x,ensure_ascii=False).encode()))
def header(t): return {'title':{'type':'text','content':t},'desc':{'type':'text','content':'synthetic'}}
base=[{'itemId':'profileme_mine','items':[]},{'itemId':'100505_-_top8'},{'itemId':'100505_-_recentlyuser'},{'category':'card','data':{'keep':True}},{'itemId':'100505_-_manage','images':[]}]
wallet={'header':header('我的钱包'),'items':[]}
topic={'itemId':'100505_-_chaohua','header':header('超话社区'),'items':[]}
cards=[{'itemId':'synthetic-promo-'+str(i),'header':header(t),'body':{}} for i,t in enumerate(active)]
other=[{'header':header('Task center')},{'itemId':'100505_-_top8','header':header('任务中心'),'body':{}},{'header':header('任务中心')},{'header':header('超话社区'),'items':[]},{'header':header('我的钱包设置'),'items':[]},None,42]
x={'items':base[:4]+[wallet,topic]+cards+base[4:]+other,'cursor':'keep'}
y={'items':base+other,'cursor':'keep'}
assert f(x)==y and f(y)==y
for n in [{},{'items':[]},{'items':[wallet,topic]+cards},{'items':None},[1]]: assert f(n)==n
for i,v in enumerate([wallet,topic]+cards): assert f({'items':[base[0],v]})=={'items':[base[0]]},i
print('PASS 15 checks: eight target modules, normal controls, empty/unknown shapes, idempotence')
