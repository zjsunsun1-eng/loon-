import json,re,subprocess,copy,hashlib,pathlib
old=pathlib.Path('/tmp/wb-current.plugin').read_text()
assert old.count('.data.comment_guide_placeholder==\\"这里在等你的评论哦\\"')==1
new=old.replace('#!date=2026-12-22 08:27','#!date=2026-12-22 16:12').replace('.data.comment_guide_placeholder==\\"这里在等你的评论哦\\"','.data.comment_guide_placeholder==\\"这里在等你的评论哦\\" or .data.comment_guide_placeholder==\\"让大家听到你的声音\\"')
assert old!=new
ol=old.splitlines(); nl=new.splitlines()
assert len(ol)==len(nl)
delta=[i+1 for i,(a,b) in enumerate(zip(ol,nl)) if a!=b]
assert delta==[2,56],delta
def expr(src):
 line=next(x for x in src.splitlines() if x.startswith('response if ${weibo_feed_comment_guide}'))
 return json.loads(line.split('response.json.jq(',1)[1][:-1])
def run(program,x):
 p=subprocess.run(['jq','-c',program],input=json.dumps(x,ensure_ascii=False),text=True,capture_output=True)
 assert p.returncode==0,p.stderr
 return json.loads(p.stdout)
def item(label='让大家听到你的声音',**kw):
 d={'item_category':'status','enable_comment_guide':True,'comment_guide_type':0,'comment_guide_placeholder':label,'comment_guide_ext':{'desc':'guide'},'buttons':[{'type':'comment','count':22}], 'text':'normal post','pic_infos':{'x':{'url':'example'}},'comments_count':22,'id':1234567890123456789,'unknown':{'keep':1}}
 d.update(kw)
 return {'category':'feed','data':d}
def hidden(i):
 v=copy.deepcopy(i);v['data']['enable_comment_guide']=False;v['data'].pop('comment_guide_placeholder',None);v['data'].pop('comment_guide_ext',None);return v
oldp,newp=expr(old),expr(new)
cases=[]
for phrase in ['让大家听到你的声音','留下你的想法吧','分享你此刻的想法','这里在等你的评论哦']:
 i=item(phrase); cases.append((phrase,{'items':[i],'cursor':'next'},{'items':[hidden(i)],'cursor':'next'}))
assert run(oldp,cases[0][1])==cases[0][1]
for k in range(1,4): assert run(oldp,cases[k][1])==cases[k][2]
for x in [item('其他评论引导'),item('让大家听到你的声音！'),item(enable_comment_guide=False),item(enable_comment_guide=1),item(comment_guide_type='0'),item(comment_guide_type=1),item(item_category='thread'),{'category':'card','data':item()['data']},{'category':'feed','data':None},{'category':'feed','data':[]},None,'string']:
 v={'items':[x],'cursor':'keep'};cases.append(('nonmatch',v,v))
for v in [None,{}, {'items':None},{'items':'bad'},{'items':{}},[1,2]]:cases.append(('bad shape',v,v))
i=item(); j=item('ordinary'); v={'items':[None,i,j],'detailInfo':{'status':item()['data']},'page':2}; w=copy.deepcopy(v);w['items'][1]=hidden(i);cases.append(('mixed',v,w))
for name,inp,expected in cases:
 actual=run(newp,inp);assert actual==expected,(name,actual,expected)
 assert run(newp,actual)==actual
# jq raw lexeme protects untouched large integer (jq1.7 default decimal).
raw=subprocess.run(['jq','-c',newp],input=json.dumps(cases[0][1],ensure_ascii=False),text=True,capture_output=True,check=True).stdout
assert '1234567890123456789' in raw
pathlib.Path('/tmp/wb1611/new/weibo-profile-compat.plugin').write_text(new)
print(json.dumps({'jq_cases':len(cases),'idempotent':len(cases),'old_labels_unchanged':3,'new_label_old_missed':True,'diff_lines':delta,'old_sha256':hashlib.sha256(old.encode()).hexdigest(),'new_sha256':hashlib.sha256(new.encode()).hexdigest()},ensure_ascii=False))
