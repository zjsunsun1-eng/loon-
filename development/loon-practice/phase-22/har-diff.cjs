'use strict';
// Explicit demo-only HAR response extraction; read-only and no raw-value output.
const path=require('node:path'),{diagnoseHar}=require('./har-projection.cjs'),SchemaDiff=require('./schema-diff.js');
const T=require(path.join(process.env.PREVIOUS_PHASES||path.resolve(__dirname,'..'),'phase-19','binary-text.js'));
const MAX_HAR=262144,MAX_BODY=65536;
function uniqueJson(s){
 const value=JSON.parse(s),stack=[];
 // Grammar already validated. Track decoded property names within each object.
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(c==='{'){stack.push(new Set());if(stack.length>64)throw Error('depth');}
  else if(c==='['){stack.push(null);if(stack.length>64)throw Error('depth');}
  else if(c==='}'||c===']')stack.pop();
  else if(c==='"'){
   let start=i;for(i++;i<s.length;i++){if(s[i]==='\\'){i++;continue;}if(s[i]==='"')break;}
   let j=i+1;while(j<s.length&&/[\t\r\n ]/.test(s[j]))j++;
   if(s[j]===':'&&stack[stack.length-1] instanceof Set){const name=JSON.parse(s.slice(start,i+1)),o=stack[stack.length-1];if(o.has(name))throw Error('duplicate');o.add(name);}
  }
 }
 return value;
}
function side(raw,opts){
 if(typeof raw!=='string'||raw.length>MAX_HAR||Buffer.byteLength(raw)>MAX_HAR||!opts||!opts.meta)throw Error('input');
 const route=diagnoseHar(raw,opts.routeOptions);if(route.status!=='ok')throw Error('route');
 const expected=opts.routeOptions.routes.find(x=>x.id===opts.routeOptions.expected);
 const root=uniqueJson(raw),samples=[],prefix='https://demo.test';
 for(const e of root.log.entries){
  const q=e?.request,r=e?.response,url=q?.url;
  if(typeof url!=='string'||url.length>2048||q.method!==expected.method||!url.startsWith(prefix+'/')||/[#\u0000-\u0020\u007f]/.test(url))continue;
  const mark=url.indexOf('?'),p=url.slice(prefix.length,mark<0?url.length:mark);
  if(p!==expected.path)continue;
  if(!r||r.status!==200)throw Error('status');
  const c=r.content;if(!c||typeof c.mimeType!=='string'||!/^application\/json(?:;[ \t]*charset=utf-8)?$/i.test(c.mimeType)||typeof c.text!=='string'||c.text.length>4*Math.ceil(MAX_BODY/3))throw Error('body');
  let json;if(c.encoding===undefined)json=c.text;
  else if(c.encoding==='base64'){const b=T.decodeBase64(c.text);if(b.length>MAX_BODY)throw Error('size');json=T.decodeUTF8(b);}
  else throw Error('encoding');
  if(Buffer.byteLength(json)>MAX_BODY)throw Error('size');
  samples.push(uniqueJson(json));if(samples.length>32)throw Error('sample-limit');
 }
 if(!samples.length)throw Error('no-observed');
 return {shape:{samples,meta:opts.meta},selected:route.expected,count:samples.length};
}
function compareHarResponses(oldText,newText,opts){
 try{
  if(!opts)return {ok:false,reason:'options'};
  const a=side(oldText,opts.old),b=side(newText,opts.new),d=SchemaDiff.compare(a.shape,b.shape);
  if(!d.ok)return {ok:false,reason:'shape'};
  return {ok:true,oldCount:a.count,newCount:b.count,changes:d.changes,hypotheses:d.hypotheses,route:{old:a.selected,new:b.selected}};
 }catch{return {ok:false,reason:'unavailable'};}
}
module.exports={compareHarResponses};
