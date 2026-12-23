from pathlib import Path
import json,re,subprocess,itertools,copy
base=Path('baseline.plugin').read_text()
new=Path('weibo-latest-1330.plugin').read_text()
keys=['weibo_feed_hot_comment','weibo_feed_rec','weibo_feed_brand_ad','weibo_feed_activity_chips','weibo_feed_comment_guide','weibo_post_hot_search','weibo_post_hot_rank','weibo_post_store']
def rules(s):
    return {re.search(r'\$\{(\w+)\}',l)[1]:(re.search(r'~= /(.*?)\/ &&',l)[1],json.loads(re.search(r'response\.json\.jq\(("(?:\\.|[^"\\])*")\)',l)[1])) for l in s.splitlines() if l.startswith('response if') and 'response.json.jq(' in l}
a,b=rules(base),rules(new)
assert a.keys()==b.keys()
assert re.findall(r'^(\w+) = switch,(true|false),',base,re.M)==re.findall(r'^(\w+) = switch,(true|false),',new,re.M)
assert len(re.findall(r'^\w+ = switch,',new,re.M))==29
assert base.split('[Mitm]')[-1]==new.split('[Mitm]')[-1]
n=0
for k in a:
    assert a[k][1]==b[k][1]; n+=1
    if k not in keys[:4]: assert a[k]==b[k]; n+=1
    else:
        for route,match in [('container_timeline',True),('container_timeline_hot',True),('container_timeline?x=1',True),('container_timeline_hot?x=1',True),('container_timeline_extra',False),('container_detail',False)]:
            assert bool(re.search(b[k][0], 'https://api.weibo.cn/2/statuses/'+route))==match; n+=1
        assert not re.search(b[k][0],'https://other.example/2/statuses/container_timeline'); n+=1
def feed(**kw): return {'category':'feed','data':{'item_category':'status',**kw}}
def ad(title): return feed(is_ad=1,mblogtype=1,ad_state=1,promotion={},ad_object={},content_auth_info={'content_auth_title':title},content_auth_info_dark={'content_auth_title':title})
normal=feed(id=123456789012345678,text='ordinary post',comment_summary={'comment_list':[{'item_category':'comment'}],'comment_info':{},'comment_like_type':0,'comment_like_icon':'x','scheme':'app:'},tag_struct=[{'tag_type':1,'tag_name':'example'}],enable_comment_guide=True,comment_guide_type=0,comment_guide_placeholder='test',comment_guide_ext='example')
ambiguous=feed(enable_comment_guide=True,comment_guide_placeholder='test',comment_guide_ext='example')
ordinary=feed(text='广告 荐读',is_ad=0,tag_struct={'unexpected':True})
wrong={'category':'other','data':copy.deepcopy(normal['data'])}
fixture={'items':[normal,ad('荐读'),ad('广告'),ambiguous,ordinary,wrong,{'category':'feed','data':None}], 'next_cursor':'abc','navigation':['推荐','最新微博'],'other':{'keep':True}}
def run(obj,prog):
    return json.loads(subprocess.run(['jq','-c',prog],input=json.dumps(obj,ensure_ascii=False),text=True,capture_output=True,check=True).stdout)
for bits in itertools.product((False,True),repeat=4):
    expect=copy.deepcopy(fixture)
    if bits[0]: expect['items'][0]['data'].pop('comment_summary')
    if bits[3]: expect['items'][0]['data'].pop('tag_struct')
    if bits[2]: expect['items'].pop(2)
    if bits[1]: expect['items'].pop(1)
    for route in ['container_timeline','container_timeline_hot']:
        result=copy.deepcopy(fixture)
        for on,k in zip(bits,keys):
            if on and re.search(b[k][0],'https://api.weibo.cn/2/statuses/'+route):result=run(result,b[k][1])
        assert result==expect,(route,bits,result,expect); n+=1
        if route=='container_timeline_hot':
            old=copy.deepcopy(fixture)
            for on,k in zip(bits,keys):
                if on and re.search(a[k][0],'https://api.weibo.cn/2/statuses/'+route): old=run(old,a[k][1])
            assert old==result; n+=1
        again=result
        for on,k in zip(bits,keys):
            if on: again=run(again,b[k][1])
        assert result==again;n+=1
for k in keys:
    for obj in ({}, {'items':None},{'items':'invalid'}):
        assert run(obj,b[k][1])==obj;n+=1
print(f'{n} synthetic and structural assertions passed')
