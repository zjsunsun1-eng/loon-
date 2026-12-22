'use strict';
// Synthetic schema only. No transport, global APIs, dependencies, or third-party protocol.
// Envelope: field 1 version=1 (uint), repeated field 2 Card (bytes).
// Card: fields 1=id>0, 2=kind (1 organic / 2 display promo), 3=issuer (1 content / 7 fixture),
// 4=protected (0/1), 5=opaque display bytes (length 1..1024). All present exactly once.
// Any unrecognized or ambiguous shape bypasses the COMPLETE original message.
const MAX_MESSAGE_BYTES=64*1024, MAX_CARDS=128, MAX_LABEL_BYTES=1024;
const invalid=()=>{throw new Error('invalid synthetic display message');};
function uint(bytes,p,end) {
  let n=0,scale=1;
  for(let i=0;i<5;i++,scale*=128) {
    if(p>=end) invalid();
    const v=bytes[p++]; n+=(v&127)*scale;
    if((v&128)===0) {
      if((i&&v===0)||n>0xffffffff) invalid();
      return [n,p];
    }
  }
  invalid();
}
function card(bytes,start,end) {
  let p=start, seen=0, id=0, kind=0, issuer=0, protectedFlag=0;
  while(p<end) {
    let [x,next]=uint(bytes,p,end);
    p=next;
    const field=x===8?1:x===16?2:x===24?3:x===32?4:x===42?5:0;
    if(!field||(seen&(1<<field))) invalid();
    seen|=1<<field;
    [x,p]=uint(bytes,p,end);
    if(field===1) {if(!x)invalid(); id=x;}
    else if(field===2) {if(x!==1&&x!==2)invalid(); kind=x;}
    else if(field===3) {if(x!==1&&x!==7)invalid(); issuer=x;}
    else if(field===4) {if(x>1)invalid(); protectedFlag=x;}
    else {if(!x||x>MAX_LABEL_BYTES||x>end-p)invalid(); p+=x;}
  }
  if(seen!==62) invalid();
  return {id,remove:kind===2&&issuer===7&&protectedFlag===0};
}
function filterSyntheticDisplay(input,enabled=false) {
  if(enabled!==true) return {status:'disabled',body:input,removed:0};
  try {
    if(!ArrayBuffer.isView(input)||Object.getPrototypeOf(input)!==Uint8Array.prototype) invalid();
    const typed=Object.getPrototypeOf(Uint8Array.prototype);
    const get=name=>Object.getOwnPropertyDescriptor(typed,name).get.call(input);
    const buffer=get('buffer'), offset=get('byteOffset'), len=get('length');
    if(!len||len>MAX_MESSAGE_BYTES)invalid();
    // Reject shared and resizable backing stores: input validated and copied synchronously
    // under a fixed-length, non-shared view contract.
    if(!(buffer instanceof ArrayBuffer)||buffer.resizable===true) invalid();
    const bytes=new Uint8Array(buffer,offset,len);
    let p=0,version=false,n=0,removed=0,outLen=0;
    const spans=[],ids=new Set();
    while(p<len) {
      const start=p;
      let [tag,next]=uint(bytes,p,len);
      p=next;
      if(tag===8) {
        if(version) invalid();
        let x; [x,p]=uint(bytes,p,len);
        if(x!==1) invalid();
        version=true;
      } else if(tag===18) {
        if(++n>MAX_CARDS) invalid();
        let x; [x,p]=uint(bytes,p,len);
        if(!x||x>len-p) invalid();
        const end=p+x,c=card(bytes,p,end);
        p=end;
        if(ids.has(c.id)) invalid();
        ids.add(c.id);
        if(c.remove){removed++;continue;}
      } else invalid();
      spans.push([start,p]);outLen+=p-start;
    }
    if(!version||!n) invalid();
    if(!removed||removed===n) return {status:'unchanged',body:input,removed:0};
    const out=new Uint8Array(outLen);
    let q=0;
    for(const [start,end] of spans){out.set(bytes.subarray(start,end),q);q+=end-start;}
    return {status:'changed',body:out,removed};
  } catch {
    return {status:'unsupported',body:input,removed:0};
  }
}
if (typeof module !== 'undefined' && module.exports)
  module.exports={filterSyntheticDisplay,MAX_MESSAGE_BYTES,MAX_CARDS,MAX_LABEL_BYTES};
