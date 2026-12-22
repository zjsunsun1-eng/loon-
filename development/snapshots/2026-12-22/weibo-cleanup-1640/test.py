import json,re,subprocess,copy,hashlib,pathlib
p=pathlib.Path(__file__).parent
old=(p/'rollback.plugin').read_text()
new=(p/'candidate.plugin').read_text()
sw='weibo_feed_activity_chips = switch,true,tag=隐藏首页活动推广标签（实验）'
line=next(x for x in new.splitlines() if x.startswith('response if ${weibo_feed_activity_chips}'))
assert new.replace('#!date=2026-12-22 16:40','#!date=2026-12-22 16:16').replace(sw+'\n\n','').replace('\n'+line,'')==old
expr=json.loads(line.split('response.json.jq(',1)[1][:-1])
def exe(d):
 r=subprocess.run(['jq','-c',expr],input=json.dumps(d,ensure_ascii=False),text=True,capture_output=True,check=True)
 return json.loads(r.stdout),r.stdout
def tag(label='任意新活动',**kw):
 d={'origin_object_type':'opaque:synthetic','tag_name':label,'tag_scheme':'sinaweibo://browser?example=1','promotion':{'marker':True}}
 d.update(kw);return d
def post(tags,**kw):
 d={'item_category':'status','tag_struct':tags,'text':'正文','buttons':[{'type':'comment','count':19}],'media_info':{'opaque':'video'},'id':1234567890123456789,'unknown':{'x':1}}
 d.update(kw);return {'category':'feed','data':d}
targets=[tag('2026年度电影角色',tag_scheme='sinaweibo://topic?example=1'),tag('搭舞台赢红包'),tag('未来任意活动'),tag('另一个活动')]
normal=[tag('V+标签',tag_type=2,origin_object_type='v_plus_darwin',bd_object_type='v_plus_darwin',tag_scheme='other'),tag('热搜',tag_type=2,origin_object_type='hot_search_topic',bd_object_type='hot_search_topic'),tag('热文',tag_type=2,origin_object_type='hot_rank_darwin',bd_object_type='hot_rank_darwin'),tag('橱窗',tag_type=2,origin_object_type='store',bd_object_type='store'),tag('普通位置',tag_type=2),tag('缺商促',promotion=None),tag('空商促',promotion={}),tag('未知bd',bd_object_type='unknown'),tag('未知type',tag_type=9),tag('非新浪',tag_scheme='https://example.com'),tag('无名称',tag_name=''),tag('空来源',origin_object_type=''),tag('非法来源',origin_object_type=1),tag('非法商促',promotion=[]),tag('非法标题',tag_name=[]),None,5,'unknown',{}]
cases=[]
for i in targets:
 x={'items':[post([i])],'cursor':'next'}
 y=copy.deepcopy(x);y['items'][0]['data']['tag_struct']=[]
 cases.append(('target',x,y))
for i in normal:
 x={'items':[post([i])],'cursor':'next'};cases.append(('normal/negative',x,x))
x={'items':[post(targets+normal),'str',None,{'category':'card','data':post(targets)['data']},post(targets,item_category='thread')],'pagination':{'next':1},'detailInfo':post(targets)}
y=copy.deepcopy(x);y['items'][0]['data']['tag_struct']=normal;cases.append(('mixed',x,y))
for x in [None,{}, {'items':None},{'items':'bad'},{'items':{}},[1,2], {'items':[post(None)]},{'items':[post({})]}]:cases.append(('malformed',x,x))
# sanitized projection: capture observed 4 target + 1 V+ chip, original 4 target + 5 non-target classes/counts
for var,t,n in [('captured',targets,[normal[0]]),('original',targets,[normal[0],normal[1],normal[1],normal[2],normal[4]])]:
 x={'items':[post([i]) for i in t+n],'cursor':'x'};y=copy.deepcopy(x)
 for item in y['items'][:4]:item['data']['tag_struct']=[]
 cases.append((var,x,y))
for name,x,y in cases:
 result,raw=exe(x);assert result==y,(name,result,y)
 assert exe(result)[0]==result
 if type(x)==dict and 'items' in x and type(x['items'])==list and any(type(i)==dict and type(i.get('data'))==dict and i['data'].get('id') for i in x['items']):assert '1234567890123456789' in raw
print(json.dumps({'jq_cases':len(cases),'idempotent':len(cases),'projected_captured_removed':4,'projected_original_removed':4,'previous_switches_rule_bytes_preserved':True,'old_sha256':hashlib.sha256(old.encode()).hexdigest(),'new_sha256':hashlib.sha256(new.encode()).hexdigest()},ensure_ascii=False))
