'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm'),cp=require('node:child_process');
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const own=(o,k)=>isObj(o)&&has(o,k);
const opt=(args,k)=>own(args,k)&&args[k]===true; // independent model, not a migration of saved Loon values
function rawArraySlices(raw){
  const start=raw.indexOf('['), end=raw.lastIndexOf(']');
  if(start<0||end<start)throw Error('array boundary');
  let at=start+1, depth=0, quoted=false, escaped=false;
  const rows=[];
  for(let i=at;i<end;i++){
    const c=raw[i];
    if(quoted){
      if(escaped)escaped=false;
      else if(c==='\\')escaped=true;
      else if(c==='"')quoted=false;
    }else if(c==='"')quoted=true;
    else if(c==='{'||c==='[')depth++;
    else if(c==='}'||c===']')depth--;
    else if(c===','&&depth===0){rows.push(raw.slice(at,i));at=i+1;}
  }
  if(quoted||depth!==0)throw Error('array nesting');
  rows.push(raw.slice(at,end));
  return {rows,head:raw.slice(0,start+1),tail:raw.slice(end)};
}
const safeRe=/^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bpldeviceapi\/device\/v1\/nav\/detail\?([^#]*)$/i;
function navCandidate(raw){
  const m=safeRe.exec(raw);if(!m)return raw;
  const parts=m[1].split('&');let i=-1;
  for(let j=0;j<parts.length;j++){
    const token=parts[j], sep=token.indexOf('='), key=sep<0?token:token.slice(0,sep);
    // Unexpected encoding, aliases or multiple values are observation-only.
    if (/%/.test(key))return raw;
    if(key.toLowerCase()!=='topnavversion')continue;
    if(i>=0||key!=='topNavVersion'||!/^topNavVersion=\d+$/.test(token))return raw;
    i=j;
  }
  if(i<0||parts[i]==='topNavVersion=0')return raw;
  parts[i]='topNavVersion=0';return raw.slice(0,raw.indexOf('?')+1)+parts.join('&');
}
const gameLink=x=>{
  if(!isObj(x)||!own(x,'live_id')||!own(x,'text_url')||typeof x.text_url!=='string')return false;
  if(!(Number.isSafeInteger(x.live_id)||(typeof x.live_id==='string'&&/^\d+$/.test(x.live_id))))return false;
  let u;try{u=new URL(x.text_url);}catch{return false;}
  if(u.origin!=='https://m.zhibo8.com'||u.pathname!=='/appurl/'||u.username||u.password||u.hash)return false;
  // Never treat another parameter's value or duplicate type keys as an advertisement.
  const t=u.searchParams.getAll('type');
  return t.length===1&&t[0]==='ai_workshop_game'&&u.search.slice(1).split('&').includes('type=ai_workshop_game');
};
function liveCandidate(raw,args,route){
  if(route!=='live_page'||!opt(args,'livepromo')||typeof raw!=='string'||Buffer.byteLength(raw)>3*1024*1024)return raw;
  try{
    const input=JSON.parse(raw);
    if(!Array.isArray(input))return raw;
    const drop=input.map(gameLink);
    if(!drop.some(Boolean))return raw;
    const {rows,head,tail}=rawArraySlices(raw);
    if(rows.length!==input.length)return raw;
    // Preserve each surviving JSON item as literal bytes, including large decimal IDs.
    const output=head+rows.filter((_,i)=>!drop[i]).join(',')+tail;
    JSON.parse(output);
    return output;
  }catch{return raw;}
}
function loadSource(file,expected){
  const b=fs.readFileSync(file);if(expected&&crypto.createHash('sha256').update(b).digest('hex')!==expected)throw Error('frozen source checksum');return b.toString();
}
function jqFor(plugin,key,routesig){
  const lines=plugin.split(/\r?\n/).filter(x=>(x.startsWith('response if ${'+key+'}==true')||x.startsWith('response if ${'+key+'} == true'))&&x.includes(routesig)&&x.includes('response.json.jq('));
  if(lines.length!==1)throw Error('ambiguous frozen jq operation');
  const m=lines[0].match(/response\.json\.jq\(("(?:\\.|[^"\\])*")\)$/);
  if(!m)throw Error('missing frozen jq operation');return JSON.parse(m[1]);
}
function translate(old,action,steps,base){
  if(!steps.length)return base;
  if(old){for(const v of steps)base=action(v,base);return base;}
  // one invocation; model explicitly restores the input of the failed stage
  const defs=steps.map((v,i)=>'def local_'+i+': . as $original | try ('+v+') catch $original;');
  return action(defs.join('\n')+'\n'+steps.map((v,i)=>'local_'+i).join(' | '),base);
}
function jq(code,text){
 const x=cp.spawnSync('jq',['-c',code],{input:text,encoding:'utf8',timeout:5000,maxBuffer:8*1024*1024});
 if(x.error||x.status!==0||!x.stdout)return text;
 return x.stdout.trimEnd();
}
function oldLive(plugin,raw){
  const line=plugin.split('\n').find(x=>x.startsWith('response if ${livepromo} == true'));
  if(!line)throw Error('missing livepromo');
  const parts=[...line.matchAll(/response\.body\.replace\(\/((?:\\.|[^/\\])*)\/([a-z]*), ("(?:\\.|[^"\\])*")\)/g)];
  if(parts.length!==2)throw Error('frozen regex extraction');
  return parts.reduce((s,[_,pattern,flags,replacement])=>s.replace(new RegExp(pattern,flags),JSON.parse(replacement)),raw);
}
function vmReq(engine,url){let result,count=0;engine.runInNewContext({$request:{url},$done:x=>{result=x.url??url;count++;}},{timeout:1000});if(count!==1)throw Error('callback count');return result;}
function vmBody(engine,body){let result,count=0;engine.runInNewContext({$response:{body},$done:x=>{result=x.body??body;count++;}},{timeout:1000});if(count!==1)throw Error('callback count');return result;}
module.exports={navCandidate,liveCandidate,loadSource,jqFor,translate,jq,oldLive,vmReq,vmBody,gameLink,routes:{nav:safeRe}};
