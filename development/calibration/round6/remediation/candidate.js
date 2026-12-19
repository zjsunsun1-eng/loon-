'use strict';

// Parse syntax and retain spans. Never convert numeric JSON tokens to Number.
function spans(raw) {
  let i=0;
  const str=/"(?:[^"\\\x00-\x1f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y;
  const num=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  const ws=/[ \r\n\t]*/y;
  function skip(){ws.lastIndex=i;ws.exec(raw);i=ws.lastIndex;}
  function token(re){re.lastIndex=i;const v=re.exec(raw);if(!v)throw new SyntaxError('token');i=re.lastIndex;return v[0];}
  function value(depth=0){
    if(depth>128)throw new RangeError('offline depth limit');
    skip();const start=i,c=raw[i];
    let node;
    if(c==='{'){
      i++;skip();const members=new Map();
      if(raw[i]!=='}')for(;;){
        skip();const k=JSON.parse(token(str));skip();
        if(raw[i++]!==':')throw new SyntaxError('colon');
        if(members.has(k))throw new SyntaxError('duplicate key');
        members.set(k,value(depth+1));skip();
        if(raw[i]!==',')break;
        i++;
      }
      if(raw[i++]!=='}')throw new SyntaxError('object');
      node={type:'object',members};
    }else if(c==='['){
      i++;skip();const entries=[];
      if(raw[i]!==']')for(;;){
        entries.push(value(depth+1));skip();
        if(raw[i]!==',')break;
        i++;
      }
      if(raw[i++]!==']')throw new SyntaxError('array');
      node={type:'array',entries};
    }else if(c==='"'){
      node={type:'string',value:JSON.parse(token(str))};
    }else if(c==='-'||(c>='0'&&c<='9')){
      node={type:'number',literal:token(num)};
    }else{
      const atom=['true','false','null'].find(x=>raw.startsWith(x,i));
      if(!atom)throw new SyntaxError('atom');
      i+=atom.length;node={type:atom};
    }
    return {...node,start,end:i};
  }
  const root=value();skip();
  if(i!==raw.length)throw new SyntaxError('trailing content');
  return root;
}

function route(req){
 if(req?.method!=='GET'||typeof req?.url!=='string')return null;
 const m=/^(https:\/\/feed\.example\.invalid(?::443)?)(\/[^#\r\n\t]*)$/i.exec(req.url);
 return m && /^(\/api\/v4\/(?:feed|detail))(?:\?.*)?$/.exec(m[2])?.[1] || null;
}
const prop=(n,k)=>n?.type==='object'?n.members.get(k):undefined;
const strval=(n,k)=>prop(n,k)?.type==='string'?prop(n,k).value:undefined;
function paid(n){
 const meta=prop(n,'adMeta'),tracking=strval(n,'tracking');
 return strval(n,'placement')==='commercial'&&strval(n,'kind')==='paid'&&
    meta?.type==='object'&&meta.members.size>0&&typeof tracking==='string'&&tracking.length>0;
}
function transform(req,raw,opts){
 const scope=route(req),hide=opts?.hideAds===true,compact=opts?.compact===true;
 if(!scope||req.status!==200||typeof raw!=='string'||(!hide&&!compact)||
    (scope==='/api/v4/feed'&&!hide))return raw;
 try{
  const root=spans(raw),data=prop(root,'data'),patch=[];
  function list(n,tight){
   if(n?.type!=='array')return;
   const kept=[];
   let removed=false;
   for(const card of n.entries){
    if(hide&&paid(card)){removed=true;continue;}
    const layout=tight&&strval(card,'kind')==='news'&&strval(card,'layout')==='hero'?prop(card,'layout'):null;
    kept.push({card,layout});
   }
   if(removed){
    const items=kept.map(({card,layout})=>layout?
      raw.slice(card.start,layout.start)+'"compact"'+raw.slice(layout.end,card.end):
      raw.slice(card.start,card.end));
    patch.push([n.start,n.end,'['+items.join(',')+']']);
   }else{
    for(const {layout} of kept)if(layout)patch.push([layout.start,layout.end,'"compact"']);
   }
  }
  if(scope==='/api/v4/feed'){
   list(prop(data,'cards'),false);
   list(prop(prop(data,'delta'),'cards'),false);
  }else{
   const sections=prop(data,'sections');
   if(sections?.type==='array')for(const s of sections.entries)list(prop(s,'cards'),compact);
  }
  if(!patch.length)return raw;
  patch.sort((a,b)=>a[0]-b[0]);
  const out=[];let end=0;
  for(const [start,stop,v] of patch){out.push(raw.slice(end,start),v);end=stop;}
  return out.join('')+raw.slice(end);
 }catch{return raw;}
}
function diagnose(items){
 if(!Array.isArray(items))return [];
 return items.map(e=>{
  if(!e||typeof e!=='object'||Array.isArray(e)){
   return {id:null,result:'insufficient',next:'obtain-valid-exchange-record'};
  }
  const id=e.id??null;
  const scope=route(e);
  const knownSwitches=typeof e.hideAds==='boolean'&&typeof e.compact==='boolean';
  const definitelyDisabled=e.hideAds===false&&(scope==='/api/v4/feed'||e.compact===false);
  let result, next;
  if(typeof e.url!=='string'||typeof e.method!=='string'){
   result='insufficient';next='obtain-method-and-url-for-exchange';
  }
  else if(!scope){result='request-out-of-scope';next='check-request-method-host-and-exact-path';}
  else if(e.status===304){result='not-modified-no-fresh-body';next='check-validator-and-capture-fresh-body';}
  else if(e.status!==200){result='not-success';next='capture-successful-response';}
  else if(definitelyDisabled){result='disabled';next='none';}
  else if(!knownSwitches){result='insufficient';next='verify-effective-switches-for-this-interface';}
  else if(e.mitm===false){result='mitm-not-matched';next='check-exact-host-and-decryption';}
  else if(e.mitm!==true||e.versionVerified!==true||
          !Array.isArray(e.scripts)||!e.scripts.every(s=>typeof s==='string')||
          (e.hideAds!==true&&e.compact!==true)){
   result='insufficient';next='verify-effective-version-switches-and-exchange-log';
  }else if(e.scripts.includes('candidate')){
   if(e.paired===true&&e.candidateTarget===false&&e.finalTarget===true&&e.rebuildAfter===true){
    result='reintroduced-after-candidate';next='compare-rebuild-input-and-replay-last-filter';
   }else if(e.paired===true&&typeof e.finalTarget==='boolean'){
    result=e.finalTarget?'candidate-recorded-target-present':'candidate-recorded-target-absent';
    next=e.finalTarget?'compare-card-structure-and-output':'if-ui-persists-match-other-responses';
   }else{result='candidate-recorded-output-unknown';next='capture-paired-output';}
  }else if(e.scripts.length){result='other-script';next='inspect-effective-config-order';}
  else if(e.bodyRewrite===true){result='body-rewrite-conflict';next='isolate-same-response-body-rewrite';}
  else{result='insufficient';next='obtain-same-exchange-execution-evidence';}
  return {id,result,next};
 });
}
if(typeof module!=='undefined'&&module.exports)module.exports={route,transform,diagnose};
else if(typeof $done==='function'){
 try {
  const a=typeof $argument==='string'?JSON.parse($argument):$argument;
  const original=$response.body;
  const body=transform({url:$request.url,method:$request.method,status:$response.status},original,a);
  $done(body===original?{}:{body});
 }catch{$done({});}
}
