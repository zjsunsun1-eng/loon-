'use strict';
// Phase 16 v0.2.0 isolated AI-only candidate. Portable Phase 13 data-policy subset below.
(function(){
const DEFAULT=Object.freeze({bytes:512*1024,depth:32,nodes:16384,path:10,array:4096});
const FORBIDDEN=new Set(['__proto__','constructor','prototype']);
const KEY=/^[A-Za-z_][A-Za-z0-9_-]{0,63}$/;
const plain=x=>x!==null&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
function read(o,k){
 const d=Object.getOwnPropertyDescriptor(o,k);
 return d&&Object.prototype.hasOwnProperty.call(d,'value')?d.value:undefined;
}
function ownData(o,k){const d=Object.getOwnPropertyDescriptor(o,k);return Boolean(d&&Object.prototype.hasOwnProperty.call(d,'value'));}
const safeKey=k=>typeof k==='string'&&KEY.test(k)&&!FORBIDDEN.has(k);
function parseFlags(defaults,value){
 try{
  if(!plain(defaults)||!plain(value))return null;
  const keys=Reflect.ownKeys(defaults),specified=Reflect.ownKeys(value),out=Object.create(null);
  if(keys.length>64||keys.some(k=>!safeKey(k)||typeof read(defaults,k)!=='boolean'))return null;
  if(specified.some(k=>!keys.includes(k)||typeof read(value,k)!=='boolean'))return null;
  for(const k of keys)out[k]=ownData(value,k)?read(value,k):read(defaults,k);
  return Object.freeze(out);
 }catch{return null;}
}
function scanJSON(source){
 const lim=DEFAULT;
 if(typeof source!=='string'||source.length>lim.bytes||utf8Length(source)>lim.bytes)throw Error('size');
 const tok=/true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
 let i=0,total=0;
 const bad=()=>{throw Error('unsupported JSON');};
 function ws(){while(source[i]===' '||source[i]==='\r'||source[i]==='\n'||source[i]==='\t')i++;}
 function str(){
  const from=i++;
  while(i<source.length){
   const ch=source[i++];
   if(ch==='"')return JSON.parse(source.slice(from,i));
   if(ch==='\\')i++; // JSON.parse validates the complete string escape grammar.
  }
  bad();
 }
 function node(depth){
  ws();if(++total>lim.nodes||depth>lim.depth)bad();
  const start=i,c=source[i];
  if(c==='"'){str();return {start,end:i};}
  if(c==='['){
   const entries=[];i++;ws();
   if(source[i]!==']')for(;;){
    if(entries.length===lim.array)bad();
    entries.push(node(depth+1));ws();
    if(source[i++]!==','){i--;break;}
   }
   if(source[i++]!==']')bad();
   return {start,end:i,entries};
  }
  if(c==='{'){
   const fields=new Map();i++;ws();
   if(source[i]!=='}')for(;;){
    if(source[i]!=='"')bad();
    const k=str();if(fields.has(k)||FORBIDDEN.has(k))bad();ws();if(source[i++]!==':')bad();
    fields.set(k,node(depth+1));ws();
    if(source[i++]!==','){i--;break;}
    ws();
   }
   if(source[i++]!=='}')bad();
   return {start,end:i,fields};
  }
  tok.lastIndex=i;const v=tok.exec(source);
  if(!v)bad();i=tok.lastIndex;return {start,end:i};
 }
 const root=node(0);ws();if(i!==source.length)bad();return root;
}

function utf8Length(value){
 let n=0;
 for(let i=0;i<value.length;i++){
  const c=value.charCodeAt(i);
  if(c<128)n++;
  else if(c<2048)n+=2;
  else if(c>=0xd800&&c<=0xdbff&&value.charCodeAt(i+1)>=0xdc00&&value.charCodeAt(i+1)<=0xdfff){n+=4;i++;}
  else n+=3;
 }
 return n;
}
const defaults=Object.freeze({live_enabled:false,live_ai:false});
const routePattern=/^https:\/\/dingshi2\.qiumibao\.com\/livetext\/data\/cache\/livetext\/\d+\/\d+\/page_\d+\/\d+\.json(?:\?[^#\s]*)?$/;
const outerPrefix='https://m.zhibo8.com/appurl/?';
function strictParams(query){
 if(!query||query.length>8192||/[\s#]/.test(query))return null;
 const parts=query.split('&'),values=new Map();
 if(parts.length>32)return null;
 for(const part of parts){
  const sep=part.indexOf('=');
  if(sep<1)return null;
  const k=part.slice(0,sep),v=part.slice(sep+1);
  if(!/^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(k)||values.has(k)||/[\x00-\x1f\x7f]/.test(v))return null;
  values.set(k,v);
 }
 return values;
}
function field(source,n,k){
 const val=n.fields.get(k);
 if(!val||val.entries||val.fields)return undefined;
 return JSON.parse(source.slice(val.start,val.end));
}
function promotional(source,n){
 if(!n.fields)return false;
 const link=field(source,n,'text_url');
 if(typeof link!=='string'||!link.startsWith(outerPrefix))return false;
 const args=strictParams(link.slice(outerPrefix.length));
 if(!args)return false;
 const type=args.get('type');
 if(type!=='ai_workshop_game'||!/^\d{1,40}$/.test(args.get('game_id')||''))return false;
 const id=field(source,n,'live_id');
 return (Number.isSafeInteger(id)&&id>=0)||(typeof id==='string'&&/^\d{1,40}$/.test(id));
}
function clearEncoding(headers){
 if(headers===undefined||headers===null)return true;
 if(typeof headers!=='object'||Array.isArray(headers))return false;
 const keys=Object.keys(headers).filter(k=>k.toLowerCase()==='content-encoding');
 return keys.length===0||keys.length===1&&typeof read(headers,keys[0])==='string'&&read(headers,keys[0]).trim().toLowerCase()==='identity';
}
function jsonType(type){
 return typeof type==='string'&&type.length<=64&&/^[ \t]*application\/json(?:[ \t]*;[ \t]*charset[ \t]*=[ \t]*(?:utf-8|"utf-8"))?[ \t]*$/i.test(type)&&!/[\r\n]/.test(type);
}
function clearType(explicit,headers){
 if(explicit!==undefined&&!jsonType(explicit))return false;
 const keys=Object.keys(headers||{}).filter(k=>k.toLowerCase()==='content-type');
 if(keys.length>1)return false;
 if(keys.length===1)return jsonType(read(headers,keys[0]));
 return explicit!==undefined;
}
function transform(meta,body,params){
 try{
  if(!meta||typeof meta.url!=='string'||meta.url.length>4096||/[\r\n]/.test(meta.url)||meta.method!=='GET'||meta.status!==200||!clearEncoding(meta.headers)||!clearType(meta.type,meta.headers))return body;
  const route=routePattern.exec(meta.url);
  if(!route)return body;
  const flags=parseFlags(defaults,params===undefined?{}:params);
  if(!flags||!flags.live_enabled||!flags.live_ai)return body;
  const root=scanJSON(body);
  if(!root.entries||!root.entries.length)return body;
  const survivors=root.entries.filter(n=>!promotional(body,n));
  if(!survivors.length||survivors.length===root.entries.length)return body;
  const first=root.entries[0],last=root.entries[root.entries.length-1];
  return body.slice(0,first.start)+survivors.map(n=>body.slice(n.start,n.end)).join(',')+body.slice(last.end);
 }catch{return body;}
}
if(typeof module==='object'&&module.exports){module.exports={transform,scanJSON};return;}
if(typeof $done!=='function')return;
let result={};
try{
 if(typeof $request==='object'&&$request&&typeof $response==='object'&&$response){
  const responseStatus=$response.status;
  const responseStatusCode=$response.statusCode;
  if(responseStatus===undefined||responseStatusCode===undefined||responseStatus===responseStatusCode){
   const input=$response.body;
   const output=transform({url:$request.url,method:$request.method,headers:$response.headers,status:responseStatus===undefined?responseStatusCode:responseStatus},input,typeof $argument==='undefined'?undefined:$argument);
   if(output!==input)result={body:output};
  }
 }
}catch{}
$done(result);
})();

