'use strict';
// Research replay only. No Loon network hook, no persistent state, no response header changes.
// Positive candidates are historical display-only routes; production integration is forbidden.
const {scanJSON,parseFlags}=require('../../loon-practice/phase-13/data/data-policy.cjs');
const {createHash}=require('node:crypto');
const MAX=256*1024;
const defaults={recommend:false,score:false};
const acceptedPages=new Set(['nba.news','football.fifa.news']);
const knownPlacement=/^20000[3-9]2$/;
function own(x,k){return !!x&&Object.hasOwn(x,k)}
function obj(x){return !!x && typeof x==='object'&&!Array.isArray(x)}
function exact(x,keys){return obj(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k))}
function parseNode(s,n){return n?JSON.parse(s.slice(n.start,n.end)):undefined}
function readURL(s){try{return new URL(s)}catch{return null}}
function selectRoute(url){
 if(typeof url!=='string'||url.length>8192||/[\s\x00-\x1f\x7f#\\]/u.test(url))return null;
 // Match raw syntax before WHATWG URL normalization; default ports, dot traversal and aliases cannot enter.
 if(/^https:\/\/bbs\.mobileapi\.hupu\.com\/\d+\/\d+(?:\.\d+)+\/bbsallapi\/recommend\/v2\/getRecommendList(?:\?[^#]*)?$/.test(url))return 'recommend';
 if(/^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/\d+(?:\.\d+)+\/bplbffapi\/device\/v1\/nav\/content(?:\?[^#]*)?$/.test(url))return 'score';
 return null;
}
function slot(x){
 return exact(x,['ad_type','is_ad','position'])&&x.is_ad===1&&
 typeof x.ad_type==='string'&&knownPlacement.test(x.ad_type)&&
 typeof x.position==='string'&&/^[3-9]2$/.test(x.position)&&
 x.ad_type.slice(-2)===x.position;
}
// Private approval fingerprint binds exact captured jump URL and public text; never archived.
// Require analyst-reviewed specific title + description + exact navigation class,
// not generic substring, and an independently scoped approval. No actual approval stored here.
function scoreIdentity(page,row){
 if(!exact(row,['desc','jumpLink','prefixIcon','prefixNightIcon','title']))return null;
 if(typeof row.title!=='string'||typeof row.desc!=='string'||!row.title||!row.desc||row.title.length>160||row.desc.length>400||
    row.prefixIcon!==null||row.prefixNightIcon!==null||typeof row.jumpLink!=='string'||row.jumpLink.length>4096)return null;
 if(!/^huputiyu:\/\/webview\/openencodeurl\?[^#]+$/.test(row.jumpLink)||/[\x00- \x7f#\\]/.test(row.jumpLink))return null;
 const u=readURL(row.jumpLink);
 if(!u||u.protocol!=='huputiyu:'||u.hostname!=='webview'||u.pathname!=='/openencodeurl'||u.username||u.password||u.port||u.hash)return null;
 const links=u.searchParams.getAll('url');
 if(links.length!==1)return null;
 if(!/^https:\/\/activity-static\.hupu\.com\/shaper\/published\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+(?:\.html)?(?:\?[^#]*)?$/.test(links[0])||/[\x00- \x7f#\\]/.test(links[0]))return null;
 const link=readURL(links[0]);
 if(!link||link.protocol!=='https:'||link.hostname!=='activity-static.hupu.com'||link.username||link.password||link.port||link.hash||
    !/^\/shaper\/published\/[^/]+\/[^/]+$/.test(link.pathname))return null;
 // Bind exact jump URL privately to avoid approving changed destination/query; do not log hashes or paths.
 return createHash('sha256').update(JSON.stringify([page,row.title,row.desc,row.jumpLink])).digest('hex');
}
function cutArray(body,node,selected){
 const rows=node.entries;
 if(!selected.some(Boolean))return [];
 if(selected.every(Boolean))return [[rows[0].start,rows.at(-1).end]];
 const cuts=[];
 for(let i=0;i<rows.length;){
  if(!selected[i]){i++;continue}
  let j=i+1;while(j<rows.length&&selected[j])j++;
  cuts.push(j<rows.length?[rows[i].start,rows[j].start]:[rows[i-1].end,rows[j-1].end]);
  i=j;
 }
 return cuts;
}
function replay(input,rawFlags={},reviewed=new Set()){
 let body;
 const pass=reason=>({body,changed:false,removed:0,reason});
 try{
  body=input?.body;
  if(input?.scope!=='private-historical-replay')return pass('not-replay');
  const mode=selectRoute(input.url);if(!mode)return pass('route');
  if(!parseFlags(defaults,rawFlags)?.[mode])return pass('off');
  if(input.method!=='GET'||input.status!==200||input.mime!=='application/json'||input.complete!==true||input.coding!=='identity'||input.writers!==1)return pass('envelope');
  if(typeof body!=='string'||Buffer.byteLength(body)>MAX||/[\uD800-\uDFFF]/u.test(body))return pass('size-or-encoding');
  const root=scanJSON(body),result=root.fields?.get('result'),cuts=[];
  if(!result?.fields)return pass('shape');
  let removed=0;
  if(mode==='recommend'){
   if(parseNode(body,result.fields.get('ad_page_id'))!=='bbs.recommend'||!result.fields.get('data')?.entries?.length)return pass('page-or-data');
   const a=result.fields.get('ad_flow');if(!a?.entries||a.entries.length>64)return pass('shape');
   // Unknown item or missing ID is kept; poster / inside_pop, data, pagination untouched.
   const selected=a.entries.map(n=>slot(parseNode(body,n)));
   removed=selected.filter(Boolean).length;
   cuts.push(...cutArray(body,a,selected));
  }else{
   const page=parseNode(body,result.fields.get('adPageId'));
   if(!acceptedPages.has(page)||!(reviewed instanceof Set)||reviewed.size>128)return pass('page-or-evidence');
   const components=result.fields.get('components');if(!components?.entries)return pass('shape');
   for(const c of components.entries){
    if(parseNode(body,c.fields?.get('code'))!=='match')continue;
    const data=c.fields?.get('data'),a=data?.fields?.get('eventInfo'),matchInfo=data?.fields?.get('matchInfo');
    if(!a?.entries||!matchInfo?.entries?.length||a.entries.length>64)return pass('match-shape');
    const selected=a.entries.map(n=>{const id=scoreIdentity(page,parseNode(body,n));return !!id&&reviewed.has(id)});
    removed+=selected.filter(Boolean).length;cuts.push(...cutArray(body,a,selected));
   }
  }
  if(!removed)return pass('no-proven-target');
  let next='',offset=0;
  for(const [start,end] of cuts){if(start<offset||end<start)return pass('overlap');next+=body.slice(offset,start);offset=end}
  next+=body.slice(offset);scanJSON(next);
  return {body:next,changed:true,removed,reason:'isolated-replay'};
 }catch{return pass('invalid')}
}
module.exports={replay,scoreIdentity,selectRoute};

