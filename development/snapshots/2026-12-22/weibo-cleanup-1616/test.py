import json,re,subprocess,copy,hashlib,pathlib,sys
root=pathlib.Path(__file__).parent
old=(root/'rollback.plugin').read_text()
label_guard='(.data.comment_guide_placeholder==\\"留下你的想法吧\\" or .data.comment_guide_placeholder==\\"分享你此刻的想法\\" or .data.comment_guide_placeholder==\\"这里在等你的评论哦\\" or .data.comment_guide_placeholder==\\"让大家听到你的声音\\")'
assert old.count(label_guard)==1
new=old.replace('#!date=2026-12-22 16:12','#!date=2026-12-22 16:16').replace(label_guard,'(.data.comment_guide_placeholder|type)==\\"string\\"')
assert new!=old
assert len(old.splitlines())==len(new.splitlines())
delta=[i+1 for i,(a,b) in enumerate(zip(old.splitlines(),new.splitlines())) if a!=b]
assert delta==[2,56],delta
def expr(src):
 line=next(x for x in src.splitlines() if x.startswith('response if ${weibo_feed_comment_guide}'))
 return json.loads(line.split('response.json.jq(',1)[1][:-1])
def run(p,x):
 v=subprocess.run(['jq','-c',p],input=json.dumps(x,ensure_ascii=False),text=True,capture_output=True,check=True)
 return json.loads(v.stdout)
def card(label,**kw):
 d={'item_category':'status','enable_comment_guide':True,'comment_guide_type':0,'comment_guide_placeholder':label,'comment_guide_ext':{'desc':'guide'},'buttons':[{'type':'comment','count':75}], 'comments_count':75,'text':'post with normal comment and ads','pic_infos':{'v':{'url':'example'}},'id':1234567890123456789,'unknown':{'keep':1}}
 d.update(kw)
 return {'category':'feed','data':d}
def hidden(i):
 v=copy.deepcopy(i);v['data']['enable_comment_guide']=False;v['data'].pop('comment_guide_placeholder',None);v['data'].pop('comment_guide_ext',None);return v
oldp,newp=expr(old),expr(new)
cases=[]
phrases=['爱评论的人运气不会差','让大家听到你的声音','留下你的想法吧','分享你此刻的想法','这里在等你的评论哦','Random new copy','全新随机引导📝','']
for i,phrase in enumerate(phrases):
 x=card(phrase); payload={'items':[x],'cursor':'next'}
 cases.append((phrase,payload,{'items':[hidden(x)],'cursor':'next'}))
 if i==0 or i>=5: assert run(oldp,payload)==payload
 else: assert run(oldp,payload)==cases[-1][2]
for x in [card('future',enable_comment_guide=False),card('future',enable_comment_guide=1),card('future',comment_guide_type='0'),card('future',comment_guide_type=2),card('future',item_category='thread'),card(None),card([]),card({}),{'category':'card','data':card('same')['data']},{'category':'feed','data':None},None,42]:
 v={'items':[x],'cursor':'keep'};cases.append(('nonmatch',v,v))
for v in [None,{}, {'items':None},{'items':'bad'},{'items':{}},[1,2]]:
 cases.append(('bad shape',v,v))
x=card('unknown future'); y=card('keep',enable_comment_guide=False); v={'items':[None,x,y],'detailInfo':{'status':card('same')['data']},'page':2}; w=copy.deepcopy(v);w['items'][1]=hidden(x);cases.append(('mixed',v,w))
x=card('new',comment_guide_ext=None);v={'items':[x]};cases.append(('optional ext',v,{'items':[hidden(x)]}))
for name,inp,expected in cases:
 result=run(newp,inp);assert result==expected,(name,result,expected)
 assert run(newp,result)==result
raw=subprocess.run(['jq','-c',newp],input=json.dumps(cases[0][1],ensure_ascii=False),text=True,capture_output=True,check=True).stdout
assert '1234567890123456789' in raw
(root/'candidate.plugin').write_text(new)
print(json.dumps({'jq_cases':len(cases),'idempotent':len(cases),'old_known_labels_preserved':4,'variant_independent':len(phrases),'diff_lines':delta,'old_sha256':hashlib.sha256(old.encode()).hexdigest(),'new_sha256':hashlib.sha256(new.encode()).hexdigest()},ensure_ascii=False))
