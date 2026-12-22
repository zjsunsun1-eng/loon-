// Original pure functions for synthetic fixtures only; no third-party schema or URL.
const keys=['label','cards'];
const typed=(obj,key)=>typeof obj?.[key]==='boolean'?obj[key]:undefined;
export function settings(defaults,args,saved) {
  return Object.fromEntries(keys.map(k=>[k,typed(saved,k)??typed(args,k)??typed(defaults,k)??false]));
}
export function saveFixture(store, patch) {
  const prior=store.read()??{};
  if(!patch||typeof patch!=='object'||Array.isArray(patch)) return false;
  const pairs=keys.filter(k=>Object.hasOwn(patch,k)&&typeof patch[k]==='boolean').map(k=>[k,patch[k]]);
  if(!pairs.length) return false;
  try {return store.write({...prior,...Object.fromEntries(pairs)})===true;} catch {return false;}
}
export function editTree(value) {
  if(!value||!Array.isArray(value.order)||!value.parts||
     Object.getPrototypeOf(value.parts)!==Object.prototype) return value;
  if(value.order.some(x=>typeof x!=='string'||!Object.hasOwn(value.parts,x))) return value;
  const drop=value.order.filter(k=>value.parts[k]?.kind==='fixture-promotion'&&value.parts[k]?.paid===true);
  if(!drop.length) return value;
  const order=value.order.filter(k=>!drop.includes(k));
  if(!order.length) return value;
  return {...value, order, parts:Object.fromEntries(Object.entries(value.parts).filter(([k])=>!drop.includes(k))),
    selected:order.includes(value.selected)?value.selected:order[0]};
}
export function editSseFixture(raw) {
  if(typeof raw!=='string'||Buffer.byteLength(raw)>8192) return raw;
  // A buffered fixture, never a streaming/production parser. Complete event separators only.
  return raw.replace(/(^|(?:\r?\n){2})([^\r\n]*(?:\r?\n(?!\r?\n)[^\r\n]*)*)(?=(?:\r?\n){2})/g,
    (match,sep,event)=>{
      const lines=event.split(/\r?\n/);
      if(lines.length!==1||!lines[0].startsWith('data: '))return match;
      try {
        const j=JSON.parse(lines[0].slice(6));
        if(j?.fixture!==true||typeof j?.showExtra!=='boolean'||j.showExtra===false)return match;
        return sep+'data: '+JSON.stringify({...j,showExtra:false});
      } catch {return match;}
    });
}
export function editWireFixture(raw) {
  if(!(raw instanceof Uint8Array)||raw.length>128||!raw.length) return raw;
  // Toy protobuf-compatible message: field 1 is a single canonical Bool; field 2+ unknown.
  // Only wire types 0 and 2 in this test format; abort before any copy on malformed or ambiguous input.
  let i=0,offset=-1;
  function read(){
    let v=0n;
    for(let b=0n;b<10n;b++){
      if(i===raw.length)throw Error('truncated');
      const oct=raw[i++];
      if(b===9n&&oct>1)throw Error('overflow');
      v|=BigInt(oct & 127)<<(b*7n);
      if(oct<128)return v;
    }
    throw Error('too long');
  }
  try{
    while(i<raw.length){
      const key=read(), num=key>>3n, kind=key&7n;
      if(num<1n||num>536870911n)throw Error('invalid field');
      if(kind===0n) {
        const start=i,v=read();
        if(num===1n) {
          if(offset>=0||i-start!==1||v>1n)throw Error('unknown shape');
          offset=start;
        }
      } else if(kind===2n&&num!==1n) {
        const len=read();if(len>BigInt(raw.length-i))throw Error('truncated block');
        i+=Number(len);
      } else throw Error('unsupported wire type');
    }
    if(offset<0||raw[offset]===0)return raw;
    const out=new Uint8Array(raw);out[offset]=0;return out;
  } catch {return raw;}
}
