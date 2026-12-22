'use strict';
// Hupu Recommend Lab r3. Offline-tested candidate, not a production script.
var HupuRecommendLab = (function () {
  var MAX = 262144, NODES = 16384, DEPTH = 32, ARR = 4096;
  var ROUTE = /^https:\/\/bbs\.mobileapi\.hupu\.com\/[0-9]+\/[0-9]+(?:\.[0-9]+)+\/bbsallapi\/recommend\/v2\/getRecommendList(?:\?[^\s#\\]*)?$/;
  var MIME = /^application\/json(?:[ \t]*;[ \t]*charset[ \t]*=[ \t]*(?:utf-8|"utf-8"))?$/i;
  var own = function (o,k) { return Object.prototype.hasOwnProperty.call(o,k); };
  function fail(){throw Error('invalid');}
  function utf8(b,a,z) {
    var s='', i=a;
    while(i<z){
      var u=b[i++], n=0, m=0;
      if(u<128){s+=String.fromCharCode(u);continue;}
      if(u>=194&&u<=223){n=1;m=128;u&=31;}
      else if(u>=224&&u<=239){n=2;m=2048;u&=15;}
      else if(u>=240&&u<=244){n=3;m=65536;u&=7;}
      else fail();
      if(i+n>z)fail();
      while(n--){var c=b[i++];if((c&192)!==128)fail();u=(u<<6)|(c&63);}
      if(u<m||u>1114111||(u>=55296&&u<=57343))fail();
      if(u>65535){u-=65536;s+=String.fromCharCode(55296+(u>>10),56320+(u&1023));}
      else s+=String.fromCharCode(u);
    }
    return s;
  }
  function scan(bytes){
    var s='',i=0,nodes=0;
    for(var p=0;p<bytes.length;p+=4096)s+=String.fromCharCode.apply(null,bytes.subarray(p,p+4096));
    var tok=/true|false|null|-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
    function ws(){while(i<s.length&&' \t\r\n'.indexOf(s.charAt(i))!==-1)i++;}
    function str(){
      var start=i++;
      while(i<s.length){
        var c=s.charAt(i++);
        if(c==='"'){
          var v=JSON.parse(utf8(bytes,start,i));
          if(/[\uD800-\uDFFF]/u.test(v))fail();
          return v;
        }
        if(c==='\\')i++;
      }
      fail();
    }
    function node(depth){
      ws();
      if(++nodes>NODES||depth>DEPTH)fail();
      var start=i,c=s.charAt(i),v,out,k;
      if(c==='"'){v=str();return {start:start,end:i,string:v};}
      if(c==='['){
        out=[];i++;ws();
        if(s.charAt(i)!==']')while(true){
          if(out.length===ARR)fail();
          out.push(node(depth+1));ws();if(s.charAt(i)!==',')break;i++;
        }
        if(s.charAt(i++)!==']')fail();
        return {start:start,end:i,entries:out};
      }
      if(c==='{'){
        out=Object.create(null);i++;ws();
        if(s.charAt(i)!=='}')while(true){
          if(s.charAt(i)!=='"')fail();
          k=str();if(own(out,k)||k==='constructor'||k==='prototype'||k==='__proto__')fail();
          ws();if(s.charAt(i++)!==':')fail();
          out[k]=node(depth+1);ws();if(s.charAt(i)!==',')break;i++;ws();
        }
        if(s.charAt(i++)!=='}')fail();
        return {start:start,end:i,fields:out};
      }
      tok.lastIndex=i;v=tok.exec(s);if(!v)fail();i=tok.lastIndex;
      return {start:start,end:i,lexeme:v[0]};
    }
    var r=node(0);ws();if(i!==s.length)fail();return r;
  }
  function exact(x) {
    var f=x.fields;
    if(!f||Object.keys(f).length!==3||!own(f,'is_ad')||!own(f,'position')||!own(f,'ad_type')||f.is_ad.lexeme!=='1')return false;
    var p=f.position.string,t=f.ad_type.string;
    return typeof p==='string'&&p.length===2&&/^[3-9]2$/.test(p)&&t==='20000'+p;
  }
  function headers(h){
    if(!h||typeof h!=='object'||Array.isArray(h))fail();
    var out=Object.create(null);
    var keys=Object.getOwnPropertyNames(h);
    if(keys.length>128)fail();
    keys.forEach(function(k){
      var n=k.toLowerCase(),d=Object.getOwnPropertyDescriptor(h,k);
      if(!/^[!#$%&'*+.^_`|~0-9a-z-]+$/.test(n)||own(out,n)||!d||typeof d.value!=='string'||/[\x00-\x08\x0a-\x1f\x7f]/.test(d.value))fail();
      out[n]=d.value;
    });
    return out;
  }

  function noTransform(v){return typeof v==='string'&&/(?:^|,)[ \t]*no-transform(?:[ \t]*(?:=|,|$))/i.test(v);}
  function requestSafe(req){
    var h=req.headers;
    if(h==null)return true;
    if(typeof h!=='object'||Array.isArray(h))return false;
    var keys=Object.getOwnPropertyNames(h),seen=false;
    if(keys.length>256)return false;
    for(var i=0;i<keys.length;i++){
      var k=keys[i],n=k.toLowerCase();
      if(n==='range'||n.indexOf('if-')===0)return false;
      if(n==='cache-control'){
        var d=Object.getOwnPropertyDescriptor(h,k);
        if(seen||!d||typeof d.value!=='string'||noTransform(d.value))return false;
        seen=true;
      }
    }
    return true;
  }
  function isRoute(req,res){
    return !!req&&!!res&&req.method==='GET'&&res.status===200&&typeof req.url==='string'&&req.url.length<=8192&&
      !/[\s\x00-\x1f\x7f#\\]/u.test(req.url)&&ROUTE.test(req.url);
  }
  function probe(req,res,arg){
    if(!arg||Object.getOwnPropertyDescriptor(arg,'recommend_probe_r3')?.value!==true||!isRoute(req,res))return null;
    var h=headers(res.headers), b=res.body, c=(h['content-encoding']||'').toLowerCase();
    var report={coding:!own(h,'content-encoding')?'absent':c==='gzip'||c==='identity'?c:'other',
      contentLengthPresent:own(h,'content-length'),contentLengthMatches:false,representation:'not-binary',knownPage:false};
    if(!(b instanceof Uint8Array))return report;
    report.contentLengthMatches=/^(?:0|[1-9][0-9]{0,5})$/.test(h['content-length']||'')&&Number(h['content-length'])===b.length;
    if(b.length>MAX){report.representation='over-limit';return report;}
    if(b[0]===31&&b[1]===139){report.representation='gzip-magic';return report;}
    try{
      var r=scan(b).fields?.result?.fields;
      report.representation='valid-json';
      report.knownPage=r?.ad_page_id?.string==='bbs.recommend';
    }catch(e){report.representation='invalid-json';}
    return report;
  }
  function transform(req,res,arg){
    if(!arg||Object.getOwnPropertyDescriptor(arg,'recommend_lab_r3')?.value!==true)return null;
    if(!isRoute(req,res))return null;
    if(!requestSafe(req))return null;
    var b=res.body;
    if(!(b instanceof Uint8Array)||!b.length||b.length>MAX)return null;
    var h=headers(res.headers);
    if(!MIME.test(h['content-type']||'')||noTransform(h['cache-control'])||
       (own(h,'content-encoding')&&!/^(?:identity|gzip)$/i.test(h['content-encoding']))||
       (own(h,'connection')&&!/^(?:close|keep-alive)$/i.test(h.connection))||
       (own(h,'vary')&&h.vary.split(',').some(function(v){return v.trim()==='*';})))return null;
    var blocked=['content-range','transfer-encoding','trailer','content-md5','content-digest','digest','repr-digest','etag','signature','signature-input','content-signature','last-modified','set-cookie'];
    if(blocked.some(function(k){return own(h,k);})||
       (res.h2_trailers!=null&&(typeof res.h2_trailers!=='object'||Object.keys(res.h2_trailers).length)))return null;
    // Requires Loon Script v2 requires_body=true. For captured gzip metadata,
    // edit only actual strict JSON bytes, never gzip bytes or guessed wire length.
    // Loon owns post-edit framing/encoding per Script API; no headers are returned.
    var coded=/^gzip$/i.test(h['content-encoding']||'');
    if(coded){
      if(own(h,'content-length')||(b[0]===31&&b[1]===139))return null;
    }else if(own(h,'content-length')&&(!/^(?:0|[1-9][0-9]{0,5})$/.test(h['content-length'])||Number(h['content-length'])!==b.length))return null;
    var root=scan(b), r=root.fields&&root.fields.result&&root.fields.result.fields;
    if(!r||!r.ad_page_id||r.ad_page_id.string!=='bbs.recommend'||!r.data||!r.data.entries||!r.data.entries.length||
       !r.data.entries.every(function(n){return n.fields&&Object.keys(n.fields).length>0;})||
       !r.ad_flow||!r.ad_flow.entries||r.ad_flow.entries.length>64)return null;
    var q=r.ad_flow.entries, yes=q.map(exact), cuts=[], j, i, total=0;
    if(!yes.some(Boolean))return null;
    var positions=Object.create(null);
    for(i=0;i<q.length;i++){
      var position=q[i].fields&&q[i].fields.position&&q[i].fields.position.string;
      if(typeof position==='string'&&/^[3-9]2$/.test(position)){
        if(own(positions,position))return null;
        positions[position]=true;
      }
    }
    if(yes.every(Boolean))cuts.push([q[0].start,q[q.length-1].end]);
    else for(i=0;i<q.length;){
      if(!yes[i]){i++;continue;}
      j=i+1;while(j<q.length&&yes[j])j++;
      cuts.push(j<q.length?[q[i].start,q[j].start]:[q[i-1].end,q[j-1].end]);i=j;
    }
    cuts.forEach(function(c){total+=c[1]-c[0];});
    var out=new Uint8Array(b.length-total), at=0, off=0;
    cuts.forEach(function(c){out.set(b.subarray(off,c[0]),at);at+=c[0]-off;off=c[1];});
    out.set(b.subarray(off),at);
    scan(out);
    return {body:out,removed:yes.filter(Boolean).length,reason:'confirmed-placement'};
  }
  function editDetailed(req,res,arg){
    try{return transform(req,res,arg)||{body:null,removed:0,reason:'preserved'};}catch(e){return {body:null,removed:0,reason:'invalid-or-unsupported'};}
  }
  return Object.freeze({edit:function(req,res,arg){return editDetailed(req,res,arg).body;},editDetailed:editDetailed,
    probe:function(req,res,arg){try{return probe(req,res,arg);}catch(e){return null;}}});
})();
if(typeof $done==='function'){
  var requestObject=typeof $request==='undefined'?null:$request;
  var responseObject=typeof $response==='undefined'?null:$response;
  var argumentObject=typeof $argument==='undefined'?null:$argument;
  var probeMode=false;
  try{probeMode=!!argumentObject&&Object.getOwnPropertyDescriptor(argumentObject,'recommend_probe_r3')?.value===true;}catch(e){}
  var candidateBody=null;
  if(probeMode){
    var report=HupuRecommendLab.probe(requestObject,responseObject,argumentObject);
    if(report)try{console.log('[recommend-probe-r3] '+JSON.stringify(report));}catch(e){}
  }else{
    var begin=Date.now(), outcome=HupuRecommendLab.editDetailed(requestObject,responseObject,argumentObject);
    candidateBody=outcome.body;
    try{
      if(argumentObject&&Object.getOwnPropertyDescriptor(argumentObject,'recommend_lab_r3')?.value===true)
        console.log('[recommend-lab-r3] changed='+(candidateBody!==null)+' inputBytes='+
          (responseObject?.body instanceof Uint8Array?responseObject.body.length:0)+' outputBytes='+
          (candidateBody!==null?candidateBody.length:(responseObject?.body instanceof Uint8Array?responseObject.body.length:0))+
          ' elapsedMs='+Math.max(0,Date.now()-begin));
    }catch(e){}
  }
  $done(candidateBody===null?{}:{body:candidateBody});
}
