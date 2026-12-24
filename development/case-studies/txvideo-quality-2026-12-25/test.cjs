const fs=require('fs'),vm=require('vm'),a=require('assert/strict');
const script=new vm.Script(fs.readFileSync(__dirname+'/txvideo-quality-r1.js','utf8'));
let n=0;const store={};const arg={enabled:true,quality:'720P'};
let req={url:'https://svv.video.qq.com/getvinfo',method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=utf-8'},body:'other=x%26defn%3Dauto&defn=auto&keep=%20'};
function run(r,quality='720P',resp,enabled=true){let out,c=0;const ctx={$request:r,$argument:{enabled,quality},$persistentStore:{read:k=>store[k],write:(v,k)=>{store[k]=v;return true}},$done:x=>{out=x;c++},console:{log(){}}};if(resp)ctx.$response=resp;script.runInNewContext(ctx,{timeout:1000});a.equal(c,1);return out;}
const t=(name,f)=>{f();n++;console.log('PASS',name)};
const reset=()=>Object.keys(store).forEach(k=>delete store[k]);
t('720 replaces only auto',()=>a.equal(run(req).body,req.body.replace('&defn=auto&','&defn=shd&')));
t('1080 preference, only request',()=>a.equal(run(req,'1080P').body,req.body.replace('&defn=auto&','&defn=fhd&')));
for(let [name,r] of Object.entries({manual:{...req,body:'defn=hd'},duplicate:{...req,body:'defn=auto&defn=auto'},wrongType:{...req,headers:{'Content-Type':'application/json'}},wrongUrl:{...req,url:'https://svv.video.qq.com/getvinfo-more'},wrongMethod:{...req,method:'GET'},noBody:{...req,body:undefined}}))t(name,()=>a.equal(run(r).body,undefined));
t('switch off',()=>a.equal(run(req,'720P',undefined,false).body,undefined));
t('server lower -> next native request 720',()=>{reset();a.equal(run({...req,body:'defn=fhd'},'1080P',{status:200,body:JSON.stringify({fl:{fi:[{name:'shd',sl:1}]}})}).body,undefined);a.equal(run(req,'1080P').body,req.body.replace('&defn=auto&','&defn=shd&'));});
t('failure in 720 mode next native automatic untouched',()=>{reset();a.equal(run({...req,body:'defn=shd'},'720P',{status:403,body:'denied'}).body,undefined);a.equal(run(req).body,undefined)});
t('1080 approved result stays untouched',()=>{reset();a.equal(run({...req,body:'defn=fhd'},'1080P',{status:200,body:'{"fl":{"fi":[{"name":"fhd","sl":1}]}}'}).body,undefined);a.ok(run(req,'1080P').body.includes('defn=fhd'));});
t('XML selection observed without edit',()=>{reset();a.equal(run({...req,body:'defn=fhd'},'1080P',{status:200,body:'<root><fl><fi><name>shd</name><sl>1</sl></fi></fl></root>'}).body,undefined);a.ok(run(req,'1080P').body.includes('defn=shd'));});
t('interim 100 no failure',()=>{reset();run({...req,body:'defn=fhd'},'1080P',{status:100,body:''});a.ok(run(req,'1080P').body.includes('defn=fhd'));});
reset();
const es=JSON.parse(fs.readFileSync(process.argv[2])).log.entries;
let actual=0;
for(let [i,x] of es.entries()){
 if(!/^https?:\/\/(svv|vv)\.video\.qq\.com\/getvinfo(?:\?|$)/.test(x.request.url))continue;
 const p=x.request.postData||{},b=Buffer.from(p.text||'',p.encoding==='base64'?'base64':'utf8').toString(),r={url:x.request.url,method:x.request.method,headers:Object.fromEntries(x.request.headers.map(h=>[h.name,h.value])),body:b};
 for(const [mode,value] of [['720P','shd'],['1080P','fhd']])t('HAR '+i+' '+mode,()=>{reset();const out=run(r,mode);a.equal(out.body,b.replace(/(^|&)defn=auto(?=&|$)/,'$1defn='+value));a.equal(out.body.replace(new RegExp('(^|&)defn='+value+'(?=&|$)'),'$1defn=auto'),b);actual++});
}
let actualResponses=0;
for(let i of [97,268,441]){
 const x=es[i],p=x.request.postData||{},d=x.response.content||{},b=Buffer.from(p.text||'',p.encoding==='base64'?'base64':'utf8').toString(),r={url:x.request.url,method:x.request.method,headers:Object.fromEntries(x.request.headers.map(h=>[h.name,h.value])),body:b};
 const resp={status:x.response.status,body:Buffer.from(d.text||'',d.encoding==='base64'?'base64':'utf8').toString()};
 t('HAR response '+i+' unchanged; 1080 cooldown',()=>{reset();const out=run(r,'1080P',resp);a.equal(out.body,undefined);a.ok(run(r,'1080P').body.includes('defn=shd'));actualResponses++});
}
console.log(JSON.stringify({total:n,actualRequestReplays:actual,actualResponseReplays:actualResponses,errors:0}));
