'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path'),
      crypto=require('node:crypto'),cp=require('node:child_process');
const {plan,POP,HON,SLOTS,LIMIT}=require('./presentation.cjs');
const gates=Object.keys(SLOTS);
const opts=Object.fromEntries(Object.values(SLOTS).map(k=>[k,true]));
const at=url=>({url,status:200,mediaType:'application/json'});
const normal=(id,slot,kind='normal-date')=>({id,slot,component:kind,purpose:'important-display',attention:'required',preserve:true});
const promo=(id,slot)=>({id,slot,component:'toy-promo-card',purpose:'optional-display',attention:'decorative',preserve:false,
                         marker:{source:'synthetic-sponsored-registry',kind:'toy-sponsor',version:1}});
const mk=(surface, lanes={})=>({fixture:'stage11-local-fixture',schema:1,surface,writer:'settled-preview',...lanes});
const f=names=>mk(names.includes('page_popups')?'popups':'honored',Object.fromEntries(names.map(k=>[k,[
 normal('toy-date-'+k.replaceAll('_','-'),k),promo('toy-sponsored-'+k.replaceAll('_','-'),k)
]])));
const absent=(m,d,o=opts)=>assert.deepEqual(plan(m,d,o).hidden,[]);
const H=f(gates.slice(1)),P=f(gates.slice(0,1));

test('all 32 synthetic switches independent over same two known route families',()=>{
 for(let mask=0;mask<32;mask++){
  const switchState=Object.fromEntries(gates.map((k,i)=>[SLOTS[k],Boolean(mask&(1<<i))]));
  const hidden=[...plan(at(POP),P,switchState).hidden,...plan(at(HON),H,switchState).hidden];
  assert.deepEqual(hidden.map(x=>x.slot),gates.filter((_,i)=>Boolean(mask&(1<<i))));
 }
});
test('do not change payload, badge, flags, notes or linked fixture metadata',()=>{
 const c={...H,badge:{unread:5},reminders:[1,2],account:{signedIn:true},calendars:[3],
          enable_dm_cam:true,enable_idaily:true,analytics:{raw:'mock'},sync:{state:'preserve'}};
 const before=JSON.stringify(c);assert.equal(plan(at(HON),c,opts).hidden.length,4);
 assert.equal(JSON.stringify(c),before);
});
test('root scope and business bodies never accessed before target route gate',()=>{
 let access=0;
 const unrelated={get reminders(){access++;return [{date:1}]},get account(){access++;return {}},
                  get sync(){access++;return {state:1}},get apps(){access++;return []}};
 for(const url of ['/sync','https://app-cdn.2q10.com/app/idays/reminders','https://idays-cdn.2q10.com/app/idays/app_ad',
   'https://idays-cdn.2q10.com/app/idays/on_this_day','https://app-cdn.2q10.com/app/idays/honored/suffix',
   'https://app-cdn.2q10.com.evil.test/app/idays/honored','https://u@app-cdn.2q10.com/app/idays/honored',
   'https://idaily-cdn.appcloudcdn.com/api/list/v3/android_mini/zh_hans?app_ver=52']) absent(at(url),unrelated);
 assert.equal(access,0);
});
test('scope accepts query and known 200 string, other status/type/surface preserve',()=>{
 assert.equal(plan({...at(POP+'?page=1'),status:'200'},P,opts).hidden.length,1);
 for(const status of [undefined,206,400,500,'200 OK',[],true])absent({...at(POP),status},P);
 for(const mediaType of ['application/octet-stream','text/html',null,'Application/JSON'])absent({...at(POP),mediaType},P);
 absent(at(HON),P);absent(at(POP),H);
});
test('no implicit, permissive, inherited or accessor option states',()=>{
 for(const v of [false,1,'true',undefined,null])absent(at(POP),P,{hideMockPopup:v});
 absent(at(POP),P,Object.create({hideMockPopup:true}));
 let access=0;absent(at(POP),P,{get hideMockPopup(){access++;return true;}});assert.equal(access,0);
});
test('unknown schema, writer, or competing popup lane always preserved',()=>{
 for(const extra of [{schema:2},{schema:'1'},{writer:'active'},{writer:'unknown'},{surface:'news'},{fixture:'unmarked'},
                     {page_popups:null},{page_popups:{}},{page_popups:[null]}])
   absent(at(POP),{...P,...extra});
 absent(at(HON),{...H,grids:null});
});
test('bad markers, normal date/reminder/sync/privacy notifications, explicit importance preserved',()=>{
 const base=promo('toy-target','page_popups');
 for(const row of [normal('toy-reminder','page_popups','reminder'),normal('toy-date','page_popups','date'),
                  normal('toy-sync','page_popups','sync-warning'),normal('toy-privacy','page_popups','privacy-warning'),
                  {...base,preserve:true},{...base,attention:'urgent'},{...base,purpose:'required-display'},
                  {...base,slot:'banner'},{...base,notification:true},
                  {...base,marker:{...base.marker,version:'1'}},{...base,marker:{...base.marker,unknown:true}}])
   absent(at(POP),mk('popups',{page_popups:[normal('toy-control','page_popups'),row]}));
});
test('duplicate/colliding identifiers and unknown row cause conservative rollback',()=>{
 const d=mk('popups',{page_popups:[normal('toy-id','page_popups'),promo('toy-id','page_popups'),promo('toy-unique','page_popups')]});
 absent(at(POP),d);
 absent(at(HON),{...H,apps:[...H.apps,normal('toy-date-grids','apps')]});
 absent(at(POP),{...P,page_popups:[...P.page_popups,null]});
});
test('mixed lanes only; preserve empty or all-ad lanes',()=>{
 for(const d of [[],[promo('toy-one','page_popups')],[promo('toy-one','page_popups'),promo('toy-two','page_popups')]])
   absent(at(POP),mk('popups',{page_popups:d}));
 const mix={...H,banner:[promo('toy-all','banner')]};
 assert.deepEqual(plan(at(HON),mix,opts).hidden.map(x=>x.slot),['apps','grids','banner_popups']);
});
test('deterministic and projected second pass empty; never writes input',()=>{
 const d={...P,page_popups:[...P.page_popups,promo('toy-extra','page_popups')]}, before=JSON.stringify(d);
 const x=plan(at(POP),d,opts);assert.deepEqual(plan(at(POP),d,opts),x);
 const ids=new Set(x.hidden.map(y=>y.id));
 absent(at(POP),{...d,page_popups:d.page_popups.filter(y=>!ids.has(y.id))});
 assert.equal(JSON.stringify(d),before);
});
test('oversized combined lanes preserve everything',()=>{
 const massive=Array.from({length:LIMIT},(_,i)=>normal('toy-unique-'+i,'apps'));
 absent(at(HON),{...H,apps:massive});
});
function frozenJq(fragment,doc){
 const bytes=fs.readFileSync(path.join(__dirname,'daysmatter.plugin'));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'9782cfa68cb7414a419cdff5b8a86789895070176ce76c5984cdb7bc735f91ed');
 const match=bytes.toString('utf8').split('\n').filter(l=>l.includes(fragment)&&l.includes('response.json.jq('));
 assert.equal(match.length,1);
 const arg=JSON.parse(match[0].split('then response.json.jq(')[1].slice(0,-1));
 const r=cp.spawnSync('jq',['-c',arg],{input:JSON.stringify(doc),encoding:'utf8',timeout:2000});
 assert.equal(r.status,0);return JSON.parse(r.stdout);
}
test('four-lane frozen baseline reproduced on toy input only; intentional contrast',()=>{
 const c={...H,badge:{count:3},enable_dm_cam:true,enable_idaily:true,analytics:{fixture:true}};
 const old=frozenJq('idays\\/honored',c);
 for(const k of gates.slice(1))assert.deepEqual(old[k],[]);
 assert.deepEqual(old.badge,{});assert.deepEqual(old.analytics,{});
 assert.equal(old.enable_dm_cam,false);assert.equal(old.enable_idaily,false);
 assert.equal(plan(at(HON),c,opts).hidden.length,4);assert.equal(c.badge.count,3);
});
test('popup frozen baseline emptied both mock promotion and reminder; candidate hides only promotion',()=>{
 const d={...P,page_popups:[normal('toy-reminder','page_popups','reminder'),promo('toy-sponsored','page_popups')]};
 const a=frozenJq('idays\\/popups',d);assert.deepEqual(a.page_popups,[]);
 assert.deepEqual(plan(at(POP),d,opts).hidden,[{slot:'page_popups',id:'toy-sponsored'}]);
});
if(process.env.BENCH==='1'){
 const d=mk('popups',{page_popups:Array.from({length:LIMIT},(_,i)=>i===1?promo('toy-one','page_popups'):
   normal('toy-date-'+i,'page_popups'))});const m=at(POP),times=[];
 for(let i=0;i<36;i++){const start=process.hrtime.bigint();assert.equal(plan(m,d,opts).hidden.length,1);if(i>=6)times.push(Number(process.hrtime.bigint()-start)/1e6);}
 times.sort((a,b)=>a-b);console.log('BENCH',JSON.stringify({rows:LIMIT,samples:30,median_ms:(times[14]+times[15])/2,scope:'Node synthetic presentation plan only'}));
}
