'use strict';

// Parse syntax and retain spans. Never convert numeric JSON tokens to Number.
function spans(raw) {
  let i=0;
  const str=/"(?:[^"\\\x00-\x1f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y;
  const num=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  const ws=/[ \r\n\t]*/y;
  function skip(){ws.lastIndex=i;ws.exec(raw);i=ws.lastIndex;}
  function token(re){re.lastIndex=i;const v=re.exec(raw);if(!v)throw new SyntaxError('token');i=re.lastIndex;return v[0];}
  function value(){
    skip();const start=i,c=raw[i];
    let node;
    if(c==='{'){
      i++;skip();const members=new Map();
      if(raw[i]!=='}')for(;;){
        skip();const k=JSON.parse(token(str));skip();
        if(raw[i++]!==':')throw new SyntaxError('colon');
        members.set(k,value());skip();
        if(raw[i]!==',')break;
        i++;
      }
      if(raw[i++]!=='}')throw new SyntaxError('object');
      node={type:'object',members};
    }else if(c==='['){
      i++;skip();const entries=[];
      if(raw[i]!==']')for(;;){
        entries.push(value());skip();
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
function exactlyOne(n){
  if(n?.type!=='number')return false;
  const m=/^([0-9]+)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]+))?$/.exec(n.literal);
  if(!m)return false;
  const frac=m[2]??'';
  const digits=(m[1]+frac).replace(/^0+/,'');
  if(!/^10*$/.test(digits))return false;
  const exp=Number(m[3]??'0');
  return Number.isSafeInteger(exp)&&exp===frac.length-digits.length+1;
}
function isAd(node){
  if(node.type!=='object')return false;
  const m=node.members,p=m.get('promotion');
  return m.get('kind')?.value==='sponsor'&&m.get('slot')?.value==='detail'&&
    exactlyOne(m.get('ad'))&&p?.type==='object'&&p.members.size>0;
}
function matches(req){
  if(req?.status!==200||req?.method!=='GET'||typeof req?.url!=='string')return false;
  const parts=/^(https:\/\/api\.example\.invalid(?::443)?)(\/[^#]*)$/i.exec(req.url);
  return !!parts&&/^\/v3\/detail(?:\?[^\r\n#]*)?$/.test(parts[2])&&!/[\r\n\t]/.test(req.url);
}
function transform(req,raw,opts){
  if(!matches(req)||typeof raw!=='string')return raw;
  const hide=opts?.hideAds===true,rebuild=opts?.rebuild===true;
  if(!hide&&!rebuild)return raw;
  try{
    const root=spans(raw);
    if(root.type!=='object')return raw;
    const items=root.members.get('items'),backup=root.members.get('backup');
    if(items?.type!=='array')return raw;
    const src=rebuild&&backup?.type==='array'?backup:items;
    const kept=hide?src.entries.filter(e=>!isAd(e)):src.entries;
    const original=raw.slice(items.start,items.end);
    const rendered=kept.length===src.entries.length?
      raw.slice(src.start,src.end):'['+kept.map(e=>raw.slice(e.start,e.end)).join(',')+']';
    return rendered===original?raw:raw.slice(0,items.start)+rendered+raw.slice(items.end);
  }catch{return raw;}
}
function diagnose(events){
  if(!Array.isArray(events))return [];
  return events.map(e=>{
    const id=e?.id;
    let result='insufficient';
    if(e?.enabled===true&&e.versionVerified===true&&e.pathMatched===true&&
       Array.isArray(e.scripts)&&[...e.scripts].every(x=>typeof x==='string')){
      if(e.scripts.includes('target'))result='target-recorded';
      else if(e.scripts.length)result='other-script';
      else if(e.bodyRewrite===true)result='body-conflict';
    }
    return {id,result};
  });
}
module.exports={transform,diagnose};
