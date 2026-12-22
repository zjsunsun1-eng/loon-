/* Synthetic whole-body framer. No transport/API hooking or live stream output. */
(function(root,factory){
  'use strict';
  if(typeof module==='object' && module && module.exports) module.exports=factory();
  else root.StreamFramer=factory();
}(this,function(){
  'use strict';
  var freeze=Object.freeze, base=freeze({maxBytes:262144,maxLineBytes:16384,maxFrameBytes:32768,maxChunks:2048});
  var own=function(a,k){return Object.prototype.hasOwnProperty.call(a,k);};
  var intrinsic=Object.getPrototypeOf(Uint8Array.prototype);
  function getter(k){return Object.getOwnPropertyDescriptor(intrinsic,k).get;}
  var getBuffer=getter('buffer'),getOffset=getter('byteOffset'),getLen=getter('byteLength');
  var brand=typeof Symbol==='function'&&Symbol.toStringTag&&Object.getOwnPropertyDescriptor(intrinsic,Symbol.toStringTag);
  function fault(s){var e=new Error(s);e.code=s;throw e;}
  function view(a){
    if(!(a instanceof Uint8Array) || (brand&&brand.get.call(a)!=='Uint8Array'))fault('E_INPUT');
    var b=getBuffer.call(a);
    if(!(b instanceof ArrayBuffer))fault('E_INPUT');
    return new Uint8Array(b,getOffset.call(a),getLen.call(a));
  }
  function caps(x){
    var o={maxBytes:base.maxBytes,maxLineBytes:base.maxLineBytes,maxFrameBytes:base.maxFrameBytes,maxChunks:base.maxChunks};
    if(x===undefined)return o;
    if(!x || (Object.getPrototypeOf(x)!==Object.prototype&&Object.getPrototypeOf(x)!==null) ||
       (typeof Object.getOwnPropertySymbols==='function'&&Object.getOwnPropertySymbols(x).length))fault('E_LIMIT');
    Object.getOwnPropertyNames(x).forEach(function(k){
      var d=Object.getOwnPropertyDescriptor(x,k);
      if(!own(base,k)||!d||!own(d,'value')||typeof d.value!=='number'||d.value<0||d.value>base[k]||Math.floor(d.value)!==d.value)fault('E_LIMIT');
      o[k]=d.value;
    });
    return o;
  }
  function utf8(x,start,end){
    var codes=[],p=start,b,n,k,j,c;
    while(p<end){
      b=x[p++];
      if(b<128){codes.push(b);continue;}
      if(b>=194&&b<=223){n=b&31;k=1;}
      else if(b>=224&&b<=239){n=b&15;k=2;}
      else if(b>=240&&b<=244){n=b&7;k=3;}
      else fault('E_UTF8');
      if(p+k>end)fault('E_UTF8');
      for(j=0;j<k;j++){c=x[p++];if(c<128||c>191)fault('E_UTF8');n=n*64+(c&63);}
      if((k===2&&n<2048)||(k===3&&n<65536)||(n>=55296&&n<=57343)||n>1114111)fault('E_UTF8');
      if(n>65535){n-=65536;codes.push(55296+Math.floor(n/1024),56320+n%1024);}
      else codes.push(n);
    }
    var out='',i;
    for(i=0;i<codes.length;i+=1024)out+=String.fromCharCode.apply(null,codes.slice(i,i+1024));
    return out;
  }
  var whitespace='[ \\t\\r\\n]*';
  var string='"((?:[^"\\\\\\u0000-\\u001F]|\\\\(?:["\\\\/bfnrt]|u[\\da-fA-F]{4}))*)"';
  var promoPattern=new RegExp('^'+whitespace+'\\{'+whitespace+string+whitespace+':'+whitespace+string+whitespace+','+whitespace+string+whitespace+':'+whitespace+string+whitespace+'\\}'+whitespace+'(?![\\s\\S])');
  function promotion(s){
    var m=promoPattern.exec(s);
    if(!m)return false;
    var a=JSON.parse('"'+m[1]+'"'),b=JSON.parse('"'+m[3]+'"');
    if(a===b||(a!=='kind'&&b!=='kind')||(a!=='scope'&&b!=='scope'))return false;
    return JSON.parse('"'+(a==='kind'?m[2]:m[4])+'"')==='demo.promo' &&
      JSON.parse('"'+(a==='scope'?m[2]:m[4])+'"')==='synthetic-display';
  }
  function sseField(line){
    var i=line.indexOf(':'), key=i<0?line:line.slice(0,i), val=i<0?'':line.slice(i+1);
    if(val.charAt(0)===' ')val=val.slice(1);
    return [key,val];
  }
  function create(mode,limits){
    if(mode!=='sse'&&mode!=='ndjson')fault('E_MODE');
    var l=caps(limits), b=new Uint8Array(0), used=0, next=0, pos=0, start=0, frame=0;
    var lines=[], bom=false, cut=[], removedBytes=0, pendingCR=false, stopped='', done=false;
    function stop(code){stopped=code;b=new Uint8Array(0);lines=[];cut=[];}
    function drop(a,z){cut.push([a,z]);removedBytes+=z-a;}
    function line(end,after){
      if(end-start>l.maxLineBytes||after-frame>l.maxFrameBytes)fault('E_LIMIT');
      var text=utf8(b,start,end);
      if(mode==='ndjson'){
        if(text){
          try{JSON.parse(text);}catch(_){fault('E_JSON');}
          if(promotion(text))drop(start,after);
        }
        frame=after;
      } else {
        if(start===0 && text.charCodeAt(0)===65279){bom=true;text=text.slice(1);}
        if(text===''){
          if(!bom && lines.length===2){
            var a=sseField(lines[0]),z=sseField(lines[1]);
            if(a[0]==='data'){var t=a;a=z;z=t;}
            if(a[0]==='event'&&a[1]==='demo.promo'&&z[0]==='data'){
              try{JSON.parse(z[1]);}catch(_){fault('E_JSON');}
              if(promotion(z[1]))drop(frame,after);
            }
          }
          lines=[];bom=false;frame=after;
        } else if(lines.length<3)lines.push(text);
      }
      start=after;
    }
    function scan(){
      while(pos<used){
        var x=b[pos];
        if(pendingCR){
          pendingCR=false;
          if(x===10){line(pos-1,pos+1);pos++;continue;}
          if(mode==='ndjson')fault('E_DELIMITER');
          line(pos-1,pos);
        }
        if(x===13){pendingCR=true;pos++;continue;}
        if(x===10){line(pos,pos+1);pos++;continue;}
        pos++;
        if(pos-start>l.maxLineBytes||pos-frame>l.maxFrameBytes)fault('E_LIMIT');
      }
    }
    function push(i,chunk){
      if(done||stopped)return false;
      try{
        if(i!==next)fault('E_SEQUENCE');
        if(next>=l.maxChunks)fault('E_LIMIT');
        var bytes=view(chunk), need=used+bytes.length;
        if(need>l.maxBytes)fault('E_LIMIT');
        if(need>b.length){
          var newBuffer=new Uint8Array(Math.min(l.maxBytes,Math.max(need,64,b.length*2)));
          newBuffer.set(b.subarray(0,used));b=newBuffer;
        }
        b.set(bytes,used);used=need;next++;
        scan();return true;
      }catch(e){stop(e.code||'E_INPUT');return false;}
    }
    function unchanged(ok,input,code){
      return ok?freeze({ok:true,changed:false,bytes:input,removed:0}):freeze({ok:false,changed:false,bytes:input,code:code});
    }
    function finish(original){
      if(done)return unchanged(false,original,'E_STATE');
      done=true;
      if(stopped)return unchanged(false,original,stopped);
      try{
        var a=view(original), i,p=0,old=0;
        if(a.length!==used)fault('E_MISMATCH');
        for(i=0;i<used;i++)if(a[i]!==b[i])fault('E_MISMATCH');
        if(pendingCR){
          if(mode==='ndjson')fault('E_DELIMITER');
          line(used-1,used);
        }
        if(frame!==used)fault('E_TRUNCATED');
        if(!cut.length)return unchanged(true,original);
        var output=new Uint8Array(used-removedBytes);
        for(i=0;i<cut.length;i++){
          output.set(b.subarray(old,cut[i][0]),p);p+=cut[i][0]-old;old=cut[i][1];
        }
        output.set(b.subarray(old,used),p);
        return freeze({ok:true,changed:true,bytes:output,removed:cut.length});
      }catch(e){return unchanged(false,original,e.code||'E_INPUT');}
      finally{b=new Uint8Array(0);lines=[];cut=[];}
    }
    return freeze({push:push,finish:finish,cancel:function(){
      if(done||stopped)return false;stop('E_CANCELLED');return true;
    }});
  }
  return freeze({create:create});
}));
