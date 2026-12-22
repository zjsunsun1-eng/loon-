/* Synthetic protobuf wire inspection. Do not apply the demo discriminator to real schemas. */
(function(root,factory){
  'use strict';
  if(typeof module==='object' && module && module.exports) module.exports=factory();
  else root.PortableProto=factory();
}(this,function(){
  'use strict';
  var freeze=Object.freeze, typed=Object.getPrototypeOf(Uint8Array.prototype);
  var get=function(name){return Object.getOwnPropertyDescriptor(typed,name).get;};
  var len=get('byteLength'), buffer=get('buffer'), offset=get('byteOffset');
  var brand=typeof Symbol==='function' && Symbol.toStringTag && Object.getOwnPropertyDescriptor(typed,Symbol.toStringTag);
  var defaults=freeze({maxBytes:262144,maxFields:2048,maxCardBytes:65536});
  function fault(code){var e=new Error(code);e.code=code;throw e;}
  function view(input) {
    if(!(input instanceof Uint8Array) || (brand && brand.get.call(input)!=='Uint8Array')) fault('E_INPUT');
    var b=buffer.call(input);
    if(!(b instanceof ArrayBuffer)) fault('E_INPUT');
    return new Uint8Array(b,offset.call(input),len.call(input));
  }
  function budgets(raw){
    var out={maxBytes:defaults.maxBytes,maxFields:defaults.maxFields,maxCardBytes:defaults.maxCardBytes};
    if(raw===undefined) return out;
    if(!raw || (Object.getPrototypeOf(raw)!==Object.prototype && Object.getPrototypeOf(raw)!==null)) fault('E_LIMIT');
    if(typeof Object.getOwnPropertySymbols==='function' && Object.getOwnPropertySymbols(raw).length) fault('E_LIMIT');
    Object.getOwnPropertyNames(raw).forEach(function(k){
      var d=Object.getOwnPropertyDescriptor(raw,k);
      if(!Object.prototype.hasOwnProperty.call(defaults,k) || !d || !Object.prototype.hasOwnProperty.call(d,'value')) fault('E_LIMIT');
      var n=d.value;
      if(typeof n!=='number' || n<0 || n>defaults[k] || Math.floor(n)!==n) fault('E_LIMIT');
      out[k]=n;
    });
    return out;
  }
  function varint(a,p,end,width,bits){
    var v=0, i, b;
    for(i=0;i<width;i++) {
      if(p>=end) fault('E_TRUNCATED');
      b=a[p++];
      if(i===width-1 && b>=bits) fault('E_VARINT');
      if(width===5) v+=(b&127)*Math.pow(128,i);
      if(b<128) return {end:p,value:v};
    }
    fault('E_VARINT');
  }
  function walk(a,p,end,counter,fn){
    while(p<end){
      if(counter.remaining--<=0) fault('E_LIMIT');
      var start=p, tag=varint(a,p,end,5,16), wire=tag.value%8,
        number=Math.floor(tag.value/8), payload=tag.end, finish;
      if(number===0) fault('E_TAG');
      if(wire===0) finish=varint(a,payload,end,10,2).end;
      else if(wire===1) finish=payload+8;
      else if(wire===5) finish=payload+4;
      else if(wire===2){
        var size=varint(a,payload,end,5,8);
        payload=size.end;finish=payload+size.value;
      } else fault('E_WIRE');
      if(finish>end) fault('E_TRUNCATED');
      fn(number,wire,start,finish,payload);
      p=finish;
    }
  }
  function inputs(bytes,limits){
    var b=budgets(limits), a=view(bytes);
    if(a.length>b.maxBytes) fault('E_LIMIT');
    return {a:a,b:b,c:{remaining:b.maxFields}};
  }
  function inspect(bytes,limits){
    try {
      var i=inputs(bytes,limits), fields=[];
      walk(i.a,0,i.a.length,i.c,function(number,wire,start,end,payload){
        fields.push(freeze({number:number,wire:wire,start:start,end:end,payloadStart:payload,payloadEnd:end}));
      });
      return freeze({ok:true,fields:freeze(fields)});
    } catch(e){return freeze({ok:false,code:e.code||'E_INPUT'});}
  }
  function removeDemoPromo(bytes,limits){
    try {
      var i=inputs(bytes,limits), a=i.a, spans=[],cut=0;
      walk(a,0,a.length,i.c,function(number,wire,start,end,payload){
        if(number!==4) return;
        if(wire!==2) fault('E_SCHEMA');
        if(end-payload>i.b.maxCardBytes) fault('E_LIMIT');
        var seen=false,promo=false;
        walk(a,payload,end,i.c,function(n,w,s,e,p){
          if(n!==1) return;
          if(w!==0 || seen) fault('E_SCHEMA');
          seen=true;promo=(e-p===1 && a[p]===1);
        });
        if(promo){spans.push([start,end]);cut+=end-start;}
      });
      if(!spans.length) return freeze({ok:true,changed:false,bytes:bytes,removed:0});
      var out=new Uint8Array(a.length-cut), old=0, pos=0;
      spans.forEach(function(span){
        out.set(a.subarray(old,span[0]),pos);
        pos+=span[0]-old;old=span[1];
      });
      out.set(a.subarray(old),pos);
      return freeze({ok:true,changed:true,bytes:out,removed:spans.length});
    } catch(e){return freeze({ok:false,changed:false,bytes:bytes,code:e.code||'E_INPUT'});}
  }
  return freeze({inspect:inspect,removeDemoPromo:removeDemoPromo});
}));
