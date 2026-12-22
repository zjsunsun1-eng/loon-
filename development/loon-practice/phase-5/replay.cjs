'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const L=require('./cross-lab.cjs');
const h=L.loadSource('hupu.plugin','824a86e493e453609bddcc0d5607daf89541988c23d3044651faff53435d7cc3');
const z=L.loadSource('zhibo8.plugin','f7eff93d9e43fde60f061d8c2b04d7c9ddaef236fb65e525b314e6138b8cfa50');
const nav=new vm.Script(L.loadSource('hupu_nav_request.js','f1a490cc80d87a87a5825bec2a334f49d5f1c7169e1489c85442d8f9ad75f645'));
const liveFan=L.jqFor(z,'fangroup','dingshi2'), liveTags=L.jqFor(z,'page_tags','news\\/native');
const hupuWet=L.jqFor(h,'forum_ad','wet_list_passthrough} == true');
const cryptoSafe=(b)=>crypto.createHash('sha256').update(b).digest('hex');
const payload=(response,requireShape)=>{
  for(const [kind,part] of [['original',response?._loonOriginal?.content],['captured',response?.content]]){
    if(typeof part?.text!=='string'||part.text.length>4*1024*1024)continue;
    try{
      const raw=part.encoding==='base64'?Buffer.from(part.text,'base64').toString('utf8'):part.encoding==null?part.text:null;
      if(raw===null)continue;
      const body=JSON.parse(raw);
      if(requireShape(body))return {kind,raw,body};
    }catch{}
  }
  return null;
};
function counts(f,code){
 const buf=fs.readFileSync(f), data=JSON.parse(buf), entries=data.log.entries;
 if(!Array.isArray(entries)||!entries.length)throw Error('empty archive');
 const r={bytes:buf.length,sha256:cryptoSafe(buf),exchanges:entries.length,matched:0,original:0,captured:0,comparisons:0,
          stableRemoved:0,candidateRemoved:0,retainedControls:0,excludedLayouts:0,confirmedControls:0,liveMatrixChecks:0,liveOriginalAiHits:0,liveCapturedAiHits:0,liveMatrixDifferences:0};
 const bodyCheck=part=>{if(part){r[part.kind]++;return true;}return false;};
 for(const e of entries){
   const request=e?.request, response=e?.response;let u;
   try{u=new URL(request?.url);}catch{continue;}
   const status=response?.status;
   if(code==='hupu_nav'){
     const originalUrl=request?._loonOriginal?.url;
     const chosen=typeof originalUrl==='string'&&L.routes.nav.test(originalUrl)?originalUrl:request.url;
     if(!L.routes.nav.test(chosen)||status!==200)continue;
     r.matched++; r[chosen!==request.url?'original':'captured']++;
     const prior=L.vmReq(nav,chosen), next=L.navCandidate(chosen);
     assert.equal(prior,next);r.comparisons++;
     const num=u.searchParams.get('topNavVersion');
     if(num!==null&&/^\d+$/.test(num))r.confirmedControls++;
   }else if(code==='hupu_wet'){
     if(u.hostname!=='bbs.mobileapi.hupu.com'||!/^\/\d+\/[\d.]+\/topics\/getTopicThreads$/.test(u.pathname)||u.searchParams.get('topic_id')!=='177'||status!==200)continue;
     r.matched++;
     const p=payload(response,j=>Array.isArray(j?.data?.list??j?.data?.threads)||j?.data&&typeof j.data==='object');if(!bodyCheck(p))continue;
     // Exact stable declared-default guard on the corpus, never apply its bypass to any live connection.
     const guard=/^https:\/\/bbs\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/topics\/getTopicThreads(?:\?(?!(?:[^#]*&)?topic_id=177(?:&|$))|$)/i;
     assert.equal(guard.test(request.url),false);
     assert.equal(L.translate(false,L.jq,guard.test(request.url)?[hupuWet]:[],p.raw),p.raw);
     r.comparisons++;r.confirmedControls++;
   }else if(code==='live_group'){
     if(u.hostname!=='dingshi2.qiumibao.com'||!/^\/livetext\/data\/cache\/livetext\/\d+\/\d+\/(?:lit_)?page_\d+\/\d+\.json$/.test(u.pathname)||status!==200)continue;
     r.matched++;const p=payload(response,Array.isArray);if(!bodyCheck(p))continue;
     const filtered=JSON.parse(L.jq(liveFan,p.raw));assert.ok(Array.isArray(filtered));r.stableRemoved+=p.body.length-filtered.length;r.retainedControls+=filtered.length;
     if(!/\/lit_page_/.test(u.pathname)){
       for(const fanOn of [false,true]){
         const sq=fanOn?JSON.stringify(filtered):p.raw;
         const input=JSON.parse(sq);
         for(const aiOn of [false,true]){
           const left=aiOn?L.oldLive(z,sq):sq, right=L.liveCandidate(sq,{livepromo:aiOn},'live_page');
           const a=JSON.parse(left), b=JSON.parse(right);
           assert.deepEqual(a,b);r.liveMatrixChecks++;
           if(fanOn&&aiOn){
             r.comparisons++;const n=input.length-b.length;
             r.candidateRemoved+=n;
             r[p.kind==='original'?'liveOriginalAiHits':'liveCapturedAiHits']+=n;
           }
         }
       }
     }else r.excludedLayouts++;
   }else if(code==='live_tags'){
     if(u.hostname!=='s.qiumibao.com'||!/^\/news\/native\/ios\/json\/[^?]+\.htm$/.test(u.pathname)||status!==200)continue;
     r.matched++;const p=payload(response,j=>j&&typeof j==='object'&&!Array.isArray(j));if(!bodyCheck(p))continue;
     const out=JSON.parse(L.jq(liveTags,p.raw)),{ai_label:x,...b}=p.body,{ai_label:y,...c}=out;
     assert.deepEqual(b,c);r.comparisons++;if(Array.isArray(x)&&x.length){r.stableRemoved+=x.length;assert.deepEqual(y,[]);}
   }
 }
 return r;
}
try{
 const pairs=process.argv.slice(2);
 if(pairs.length%2||!pairs.length)throw Error('missing files');
 for(let i=0;i<pairs.length;i+=2)console.log(JSON.stringify({dataset:pairs[i],...counts(pairs[i+1],pairs[i])}));
}catch{console.error('Live response check failed (raw details withheld)');process.exitCode=1;}
