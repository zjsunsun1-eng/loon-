'use strict';
// Standalone offline validation, not a Loon script or live transport.
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path');
const METHODS=Object.freeze({
  card:'getMarketingPromotionCardV4', activity:'getMarketingPromotionActivityListV3',
  badge:'getMarketingPromotionActivityEntry'
});
const MAX_BYTES=1024*1024, MAX_COUNT=4096, MAX_DEPTH=24, MAX_NODES=32768;
const TYPES=new Set([2,3,4,6,8,10,11,12,13,14,15]);
const EXACT_BADGE=[12,0,0,2,0,1,1,2,0,7,0,0,0];
const frozen=fs.readFileSync(path.join(__dirname,'yinxiang_promo.js'));
const digest='3ea34fe59cd89b1cdc28b281cffd0724628a2492978cdd56c26afbaf11cef721';
if(crypto.createHash('sha256').update(frozen).digest('hex')!==digest)throw Error('baseline mismatch');
const baseline=new vm.Script(frozen.toString('utf8'));
const fail=()=>{throw Error('invalid or unsupported frame');};
function classify(frame,opts){
  if(!(frame instanceof Uint8Array)||frame.byteLength<17||frame.byteLength>MAX_BYTES||!opts||typeof opts!=='object')return null;
  const view=new DataView(frame.buffer,frame.byteOffset,frame.byteLength);
  // Method bytes are inspected first; no note, media, session, or synchronization body is decoded.
  if(view.getUint32(0)!==0x80010002)return null;
  const n=view.getInt32(4);
  if(n<1||n>128||12+n>=frame.length)return null;
  const kind=Object.keys(METHODS).find(key=>METHODS[key].length===n&&
    [...METHODS[key]].every((c,i)=>frame[8+i]===c.charCodeAt(0)));
  if(!kind||!Object.hasOwn(opts,kind==='card'?'hide_banner':'hide_badge')||
     opts[kind==='card'?'hide_banner':'hide_badge']!==true)return null;
  const body=12+n;
  if(kind==='badge'){
    return frame.length===body+EXACT_BADGE.length&&EXACT_BADGE.every((v,i)=>frame[body+i]===v)?kind:null;
  }
  let i=body, nodes=0;
  function span(n) {if(!Number.isInteger(n)||n<0||n>frame.length-i)fail();const base=i;i+=n;return base;}
  function byte(){return frame[span(1)];}
  function length(){const size=view.getInt32(span(4));if(size<0)fail();return size;}
  function count(){const k=length();if(k>MAX_COUNT)fail();return k;}
  function type(){const t=byte();if(!TYPES.has(t))fail();return t;}
  function val(t,depth){
    if(depth>MAX_DEPTH||++nodes>MAX_NODES)fail();
    switch(t){
      case 2: if(byte()>1)fail(); return;
      case 3: span(1);return;
      case 4: case 10: span(8);return;
      case 6: span(2);return;
      case 8: span(4);return;
      case 11: span(length());return;
      case 12: {
        const fields=new Set();
        for(;;){
          const inner=byte();if(inner===0)return;
          const id=view.getInt16(span(2));if(fields.has(id))fail();fields.add(id);
          val(inner,depth+1);
        }
      }
      case 13: {
        const k=type(),v=type(),c=count();
        for(let j=0;j<c;j++){val(k,depth+1);val(v,depth+1);}
        return;
      }
      case 14: case 15: {
        const el=type(),c=count();for(let j=0;j<c;j++)val(el,depth+1);return;
      }
      default: fail();
    }
  }
  try{
    // One success field, ID 0, list<struct>, exactly one root STOP, no trailing bytes.
    if(byte()!==15||view.getInt16(span(2))!==0||byte()!==12)return null;
    const top=count();
    if(top===0)return null;
    for(let j=0;j<top;j++)val(12,1);
    return byte()===0&&i===frame.length?kind:null;
  }catch{return null;}
}
function applyFrozen(frame,opts){
  let out,calls=0;
  baseline.runInNewContext({Uint8Array,DataView,$response:{body:frame},$argument:opts,$done(x){calls++;out=x.body??frame;}},{timeout:1200});
  if(calls!==1)throw Error('unexpected callback contract');
  return out;
}
function applyCandidate(frame,opts){
  try{return classify(frame,opts)?applyFrozen(frame,opts):frame;}catch{return frame;}
}
module.exports={applyCandidate,applyFrozen,classify,METHODS,MAX_BYTES,MAX_COUNT,MAX_DEPTH,MAX_NODES};
