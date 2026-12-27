const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const old=fs.readFileSync('base.js','utf8'),next=fs.readFileSync('gamersky-feed-v202612271249.js','utf8');
const asText=x=>!x||typeof x.text!=='string'?null:x.encoding==='base64'?Buffer.from(x.text,'base64').toString('utf8'):x.text;
function run(code,body,url,request,arg){let result,calls=0;vm.runInNewContext(code,{$request:{url,body:request},$response:{body},$argument:arg,$done:r=>{calls++;result=r;}},{timeout:2000});assert.equal(calls,1);return result.body??body}
let tests=0,real=0,oldCases=0,positives=0,other=0,article=0;const evidence=[];
function unsafe(raw){return /(?:[:\[,]\s*)-?\d{16,}(?=\s*[,}\]])/.test(raw)}
for(const f of ['1485','1486']){
 const bytes=fs.readFileSync(f+'.har'),entries=JSON.parse(bytes).log.entries;evidence.push({file:f,requests:entries.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),targets:[]});
 for(let i=0;i<entries.length;i++){
  const e=entries[i],u=e.request.url,b=asText(e.response.content),req=asText(e.request.postData);
  if(!b)continue;if(!/https?:\/\/router[0-9]*\.gamersky\.com\/@\/(lists\/getListElements|postPage\/index)\//i.test(u))continue;
  let parsed;try{parsed=JSON.parse(b)}catch{continue}
  if(e.response.status!==200)continue;real++;
  const r=(()=>{try{return JSON.parse(req)}catch{return null}})();
  const target=r?.listName==='2_头条列表'?'head':r?.listName==='19_游戏列表'?'game':null;
  const switches=/postPage/.test(u)?['gamecard','banner','buy','collection','qq']:['related','hot','ads']; if(/postPage/.test(u))article++;
  for(let bits=0;bits<(1<<switches.length);bits++){
   let a=Object.fromEntries(switches.map((k,j)=>[k,!!(bits&(1<<j))]));const prior=run(old,b,u,req,a);const no=run(next,b,u,req,{...a,headline_carousel:false,game_shortcuts:false});assert.equal(no,prior);oldCases++;
   for(let flags=0;flags<4;flags++){
    const head=!!(flags&1),game=!!(flags&2),after=run(next,b,u,req,{...a,headline_carousel:head,game_shortcuts:game});let expected=JSON.parse(prior);
    if((target==='head'&&head)||(target==='game'&&game)){
      assert(!unsafe(prior),'unsafe integer in target');assert(expected.listElements.length>1);assert.equal(expected.listElements[0].type,target==='head'?'huanDeng':'wangYe');
      expected.listElements=expected.listElements.slice(1);
      assert.deepEqual(JSON.parse(after),expected);positives++;
    }else{assert.equal(after,prior);other++}
    tests++;
   }
  }
  if(target)evidence.at(-1).targets.push({index:i+1,list:r.listName,old:parsed.listElements.length,removedType:parsed.listElements[0].type,remaining:parsed.listElements.length-1,script:e._loon?.script||[],rewrite:e._loon?.rewrite?.length||0})
 }
}
const url='https://router5.gamersky.com/@/lists/getListElements/6.34.91/530153/App_iOS';
const head={type:'huanDeng',childElements:[{title:'轮播'}]},game={type:'wangYe',contentUrl:'https://app.gamersky.com/zt/channel_navigation/banner_Channel_19_20_20260913165257.html?channelId=19'},news={type:'sanTu',title:'普通新闻'},args={headline_carousel:true,game_shortcuts:true};
const check=(list,page,rows,expected,extra={},actualPage=page)=>{
 const x={code:0,pageIndex:actualPage,listElements:rows,...extra},r={listName:list,pageIndex:page};assert.deepEqual(JSON.parse(run(next,JSON.stringify(x),url,JSON.stringify(r),args)).listElements,expected);tests++;
};
check('2_头条列表',0,[head,news],[news]);check('19_游戏列表',0,[game,news],[news]);check('2_头条列表',0,[head],[head]);check('19_游戏列表',0,[game],[game]);check('22_头条列表',0,[head,news],[head,news]);check('2_头条列表',1,[head,news],[head,news]);check('19_游戏列表',1,[game,news],[game,news]);check('2_头条列表',0,[news,head],[news,head]);check('19_游戏列表',0,[news,game],[news,game]);check('2_头条列表',0,[head,news],[head,news],{commentSetting:{}});check('19_游戏列表',0,[{...game,contentUrl:game.contentUrl.replace('channelId=19','channelId=190')},news],[{...game,contentUrl:game.contentUrl.replace('channelId=19','channelId=190')},news]);check('19_游戏列表',0,[game,news],[game,news],{},1);check('2_头条列表',0,[head,news],[head,news],{},1);check('19_游戏列表',0,[{...game,contentUrl:game.contentUrl.replace('app.gamersky.com','other.example')},news],[{...game,contentUrl:game.contentUrl.replace('app.gamersky.com','other.example')},news]);check('评论列表',0,[game,news],[game,news]);check('19_游戏列表',0,[game,news],[game,news],{code:1});check('2_头条列表',0,[{...head,childElements:[]},news],[{...head,childElements:[]},news]);check('19_游戏列表',0,[head,news],[head,news]);
assert.equal(evidence.flatMap(x=>x.targets).length,3);
const info={realResponses:real,articleResponses:article,oldSwitchOffComparisons:oldCases,bothSwitchesCombinations:tests-18,positiveCombinations:positives,unchangedCombinations:other,syntheticTests:18,actual:I(evidence)};
function I(x){return x}
fs.writeFileSync('replay-result.json',JSON.stringify(info,null,2)+'\n');console.log(info)
