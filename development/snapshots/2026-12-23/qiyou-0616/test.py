import json,re,subprocess,itertools,copy,sys
from pathlib import Path
R=json.loads(Path('rules.json').read_text())
P=Path('qiyou.plugin').read_text()
assert P.count('response if ')==len(R)==7
for r in R:assert 'response.json.jq('+json.dumps(r['jq'],ensure_ascii=False)+')' in P
S=['home_banner','home_shortcuts','home_hot','profile_banner','profile_tools']
API='https://api.qiyou.cn/api/common_bll/'
def run(url,obj,sw,method='GET',status=200):
  if method!='GET' or status!=200:return copy.deepcopy(obj)
  for r in R:
    if sw[r['sw']] and re.search(r['regex'],url) and all(re.search(q['regex'],url) for q in r.get('extra',[])):
      p=subprocess.run(['jq','-c',r['jq']],input=json.dumps(obj,ensure_ascii=False),text=True,capture_output=True,check=True)
      obj=json.loads(p.stdout)
  return obj
def check(got,want):
  assert got==want,(got,want)
cases=0
for bits in itertools.product([False,True],repeat=5):
  sw=dict(zip(S,bits))
  ads={'data':[{'advertise_type':6,'advertise_data_list':[{'adv_type':6,'id':9007199254740993}]},{'advertise_type':7,'advertise_data_list':[{'adv_type':7}]},{'advertise_type':9,'advertise_data_list':[{'adv_type':9}]},{'advertise_type':6,'advertise_data_list':[{'adv_type':8}]}],'keep':'ok'}
  want=copy.deepcopy(ads);want['data']=[z for j,z in enumerate(want['data']) if not ((j==0 and sw['home_banner']) or (j==1 and sw['profile_banner']))]
  check(run(API+'v1/client_advertisements?client_type=20&app_type=ios',ads,sw),want); cases+=1
  for pos,k in [('ACCT_LIST','home_shortcuts'),('MEMBER_BANNER','profile_banner'),('COMMON_TOOL','profile_tools'),('OTHER',None)]:
    body={'data':[{'title':'example','redirect_way':'WEB'}],'keep':3}
    want=copy.deepcopy(body)
    if k and sw[k]:want['data']=[]
    check(run(API+'v1/common_operation?x=a&position='+pos+'&version=1',body,sw),want);cases+=1
  body={'top_list':[{'top_type':'hot','selected_top_games':[{'game_id':123,'zone_info':[1,2]}]},{'top_type':'newest','selected_top_games':[{'game_id':7}]}]}
  want=copy.deepcopy(body)
  if sw['home_hot']:want['top_list'][0]['selected_top_games']=[]
  check(run(API+'v2/game/game_top_list/ios/list?top_type=hot',body,sw),want);cases+=1
  check(run(API+'v2/game/game_top_list/ios/list?top_type=newest',body,sw),body);cases+=1
  check(run(API+'v2/game/game_top_list/ios/list',body,sw),body);cases+=1
  notice={'notices':[{'notice_type':'ACTIVITY_NOTICE','notice_summary':'认证大学生身份 专属会员特价'},{'notice_type':'GAME_NOTICE','notice_summary':'会员特价'},{'notice_type':'ACTIVITY_NOTICE','notice_summary':'其他活动'}],'count':3}
  want=copy.deepcopy(notice)
  if sw['profile_banner']:want['notices'].pop(0);want['count']=2
  check(run(API+'v1/notices?client_type=20',notice,sw),want);cases+=1
  for route in ['v4/member/login_status','v1/members/benefits','v2/game/app_game_list','v1/game/app_comic_list','v1/client/config','v2/game/game_play_list/ios/list','v1/game_recommend/banner']:
    body={'data':[{'title':'protected','redirect_way':'WEB'}],'member':True,'game_id':1}
    check(run(API+route,body,sw),body);cases+=1
  for route,body in [('v1/common_operation?position=ACCT_LIST2',{'data':[{'title':'x','redirect_way':'WEB'}]}),('v1/common_operation?foo=position=ACCT_LIST',{'data':[{'title':'x','redirect_way':'WEB'}]}),('v1/common_operation?position=ACCT_LIST',{'data':[{'unrelated':1}]}),('v1/client_advertisements?app_type=android&client_type=20',ads)]:
    check(run(API+route,body,sw),body);cases+=1
  check(run(API+'v1/common_operation?position=ACCT_LIST',{'data':[{'title':'x','redirect_way':'WEB'}]},sw,status=401),{'data':[{'title':'x','redirect_way':'WEB'}]});cases+=1
print('PASS',cases,'synthetic switch and preservation cases')

