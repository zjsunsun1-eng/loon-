const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path');
const base=process.argv[2]||require('node:path').resolve(__dirname,'../../..');
const code=fs.readFileSync(path.join(base,'unicom-clean-v1.2.js'),'utf8'), plugin=fs.readFileSync(path.join(base,'unicom.plugin'),'utf8');
const defaults=Object.fromEntries([...plugin.matchAll(/^(\w+) = switch,(true|false),/gm)].map(m=>[m[1],m[2]==='true']));
assert.equal(Object.keys(defaults).length,16);
const pattern=new RegExp([...plugin.matchAll(/^response if \$\{url\} ~= \/(.*)\/ && \$\{response.status\}/gm)].at(-1)[1]);
const root='https://m.client.10010.com';
const cases=[
['/mobileService/customer/accountListData.htm','splash',{adv:{startup_adv:{advCntList:[1],qkActId:'x'}},balance:10},{adv:{startup_adv:{advCntList:[],qkActId:''}},balance:10}],
['/mobileService/customer/getclientconfig.htm','splash',{DTO:'{"tencentAdvertFlag":"1","adMaxTime":"3","homePopUpUrl":"https://a","dailyLotteryIsShow":"1"}'},{DTO:'{"tencentAdvertFlag":"0","adMaxTime":"0","homePopUpUrl":"","dailyLotteryIsShow":"1"}'}],
['/clientIndex/api/v1/index/queryIndexCfig/abc','nearby',{data:{indexHeadTab:{tabCfgArray:[{title:'首页'},{title:'附近 闪送'},{title:'账单'}]},esimPadSwitchFlag:'1'}},{data:{indexHeadTab:{tabCfgArray:[{title:'首页'},{title:'账单'}]},esimPadSwitchFlag:'1'}}],
['/clientIndex/homefusion/fuInter','popup',{'HomeFusion.backGroundQuery':{result:[1]},'HomeFusion.fuchuangAdv_A8':{advCntList:[1]},'HomeFusion.bottomLabel':{x:1}},{'HomeFusion.backGroundQuery':{result:[]},'HomeFusion.fuchuangAdv_A8':{advCntList:[]},'HomeFusion.bottomLabel':{x:1}}],
['/mobileService/activity/homePopUpActivityNew.htm','popup',{status:'0000',data:{ad:1},msg:'OK'},{status:'0000',data:null,msg:'OK'}],
['/getDataFromService?x=1&methodType=topAdGet&y=2','search',{data:[1],account:1},{data:[],account:1}],
['/search_service/search/searchScrollWord','search',{data:[1],business:[2]},{data:[],business:[2]}],
['/clientIndex/v1/api/query517Active','activity',{data:{carouselFlag:true,central:[1],top:[2]}},{data:{carouselFlag:false,central:[],top:[]}}],
['/clientIndex/api/v1/index/queryIndexExclusiveOffers/id','activity',{respCode:'0000',data:[1]},{respCode:'0000',data:null}],
['/clientIndex/api/v1/index/queryOMO/id','nearby_store',{data:{omoOpenFlag:'1',listOMOInfo:[1]}},{data:{omoOpenFlag:'0',listOMOInfo:[]}}],
['/clientIndex/api/v1/index/queryIndexWaterfall/id','home_feed',{data:[1],code:0},{data:null,code:0}],
['/mobileserviceNine/api/v1/homeService/getServiceHomeMarketingBits','service_ads',{data:{hiddenTop:false,hiddenBottom:false,topList:[1],bottomList:[1]}},{data:{hiddenTop:true,hiddenBottom:true,topList:[],bottomList:[]}}],
['/clientMyPage/v1/api/getMyUnicomDate','my_ads',{data:{tagTitle:'promo',balance:2}},{data:{tagTitle:'',balance:2}}],
['/clientMyPage/v1/api/precisionKeyAndActivity','my_ads',{data:{goods:[1],orders:[1]}},{data:{goods:[],orders:[1]}}],
['/clientMyPage/v1/api/myPoints','my_points',{data:{goodsList:[1],myPointsRedShowFlag:true,myPointsShowFlag:true,balance:2}},{data:{goodsList:[],myPointsRedShowFlag:false,myPointsShowFlag:false,balance:2}}],
['/clientMyPage/v1/api/aggregateFloorConfig','my_ads',{data:{isCarousel:1,aggregateFloorMore:[1],myOrder:{redDotSwitch:true},shoppingCart:{configFlag:true}}},{data:{isCarousel:0,aggregateFloorMore:null,myOrder:{redDotSwitch:true},shoppingCart:{configFlag:true}}}],
['/clientMyPage/v1/api/myColorfulRingtone','ringtone',{data:{showFlag:true,goodsList:[1]}},{data:{showFlag:false,goodsList:[]}}],
['/clientMyPage/v1/api/myRecommend','my_ads',{data:{myRecommendShowFlag:true,pageList:[1]}},{data:{myRecommendShowFlag:false,pageList:[]}}],
['/clientMyPage/v1/api/copywritingAdvertisement','my_ads',{data:{pageList:[1]}},{data:{pageList:[]}}],
['/clientMyPage/v1/api/myWallet','my_wallet',{data:{payShowFlag:true,balance:1}},{data:{payShowFlag:false,balance:1}}]
];
let n=0;
function run(url,body,args=defaults,status=200){let out,calls=0;vm.runInNewContext(code,{$argument:args,$request:{url},$response:{status,body:typeof body==='string'?body:JSON.stringify(body)},$done:x=>{out=x;calls++}});assert.equal(calls,1);return out.body===undefined?body:JSON.parse(out.body);}
for(const [url,k,a,b] of cases){
  assert.ok(pattern.test(root+url),url);n++;
  let args={...defaults,[k]:true};assert.deepEqual(run(root+url,a,args),b);n++;
  assert.deepEqual(run(root+url,b,args),b);n++;
  assert.deepEqual(run(root+url,a,Object.fromEntries(Object.keys(defaults).map(x=>[x,false]))),a);n++;
  assert.deepEqual(run('https://evil.example'+url,a,args),a);n++;
  assert.deepEqual(run(root+url,{...a,code:401},args),{...a,code:401});n++;
  assert.deepEqual(run(root+url,a,args,403),a);n++;
  assert.deepEqual(run(root+url,'not-json',args),'not-json');n++;
}
for(const url of ['/mobileService/customer/accountListData.htm.fake','/getDataFromService?methodType=topAdGetOther','/clientMyPage/v1/api/newUserInfo','/clientIndex/v1/api/navHome','/clientMyPage/v1/api/getDeviceInfo','/mobileService/customer/login.htm']){
  assert.equal(pattern.test(root+url),false);n++;
  const original={data:{trafficVo:{num:1},ad:[1]}};assert.deepEqual(run(root+url,original),original);n++;
}
assert.deepEqual(run(root+'/clientMyPage/v1/api/myWallet',cases.at(-1)[2]),cases.at(-1)[2]);n++;
assert.deepEqual(run(root+'/clientIndex/api/v1/index/queryIndexCfig/abc',{data:{indexSelectedTabOpenFlag:true,indexSelectedTab:{tabCfgArray:[1]},myDeviceSwitchFlag:'1',myDeviceProgramUrls:'abc'}},{home_shop:true,my_device:true}),{data:{indexSelectedTabOpenFlag:false,indexSelectedTab:{tabCfgArray:[]},myDeviceSwitchFlag:'0',myDeviceProgramUrls:''}});n++;
assert.deepEqual(run(root+'/mobileService/customer/accountListData.htm',{adv:{startup_adv:{advCntList:'unknown'}}}),{adv:{startup_adv:{advCntList:'unknown'}}});n++;
assert.equal(plugin.match(/^response if /gm).length,2);n++;
assert.equal(plugin.includes('Tag36/Surge/refs/heads/main/unicom-ad-clean.js'),false);n++;
assert(!/\$(?:httpClient|notification)/.test(code));n++;
console.log(n+' assertions passed (20 synthetic response scenarios + negative scope/contract); no HAR or real-device test.');
