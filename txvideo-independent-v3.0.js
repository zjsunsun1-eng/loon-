/* Tencent Video independent cleanup V3.0 native JCE local splash order selection; HAR 1445 observed protocol structures.
 * No external dependencies, no request changes, no media or entitlement changes. */
(function(){
'use strict';
const MAX=16*1024*1024,LIM=150000;
const diag={kind:"unknown",input:0,output:0,removed:0,changed:false,result:"not_executed"};
const fail=()=>{throw Error('Invalid wire')};
const need=(b,p,n)=>{if(!Number.isSafeInteger(n)||n<0||p<0||p+n>b.length)fail()};
const be=(b,p,n)=>{need(b,p,n);let v=0;while(n--)v=v*256+b[p++];return v};
const put=(b,p,n)=>{need(b,p,4);new DataView(b.buffer,b.byteOffset,b.byteLength).setUint32(p,n,false)};
const cat=xs=>{let n=xs.reduce((s,x)=>s+x.length,0);if(n>MAX)fail();let b=new Uint8Array(n),p=0;for(let x of xs){b.set(x,p);p+=x.length}return b};
const ascii=(b,s)=>b.length===s.length&&b.every((x,i)=>x===s.charCodeAt(i));
const chars=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const gz=b=>b[0]===31&&b[1]===139&&b[2]===8;
const unzip=b=>{let v=$utils.ungzip(b);if(!(v instanceof Uint8Array)||v.length>MAX)fail();return v};
const zip=b=>$utils.gzip(b);
function vi(b,p){let v=0n;for(let i=0;i<10;i++){need(b,p,1);let c=b[p++];if(i===9&&c>1)fail();v|=BigInt(c&127)<<BigInt(i*7);if(!(c&128))return[v,p]}fail()}
function enc(n){n=BigInt(n);let a=[];do{a.push(Number(n&127n)|(n>=128n?128:0));n>>=7n}while(n);return Uint8Array.from(a)}
function pb(b){if(b.length>MAX)fail();let p=0,a=[];while(p<b.length){if(a.length>LIM)fail();let start=p,[k,np]=vi(b,p);p=np;let f=Number(k>>3n),w=Number(k&7n),data=p;if(!f||f>536870911)fail();if(w===0)p=vi(b,p)[1];else if(w===1||w===5){let n=w===1?8:4;need(b,p,n);p+=n}else if(w===2){let[n,np]=vi(b,p);p=np;data=p;if(n>BigInt(MAX))fail();need(b,p,Number(n));p+=Number(n)}else fail();a.push({f,w,data:b.subarray(data,p),raw:b.subarray(start,p)})}return a}
const ld=(f,b)=>cat([enc(f*8+2),enc(b.length),b]);
const sel=(fs,k,w=2)=>fs.filter(x=>x.f===k&&x.w===w);
const one=(fs,k,w=2)=>{let a=sel(fs,k,w);return a.length===1?a[0]:null};
const exact=(f,s)=>!!f&&ascii(f.data,s);
const val=(f,n)=>!!f&&f.data.length===1&&f.data[0]===n;
const fields=(b)=>pb(b);
const typePrefix='type.googleapis.com/com.tencent.qqlive.protocol.pb.';
function typed(b,type){let a=fields(b),t=one(a,1),v=one(a,2);if(!exact(t,typePrefix+type)||!v||a.length!==2)return null;fields(v.data);return v.data}
function only(fs,allowed){return fs.every(f=>allowed.includes(f.f))}
function adBlock(b,kind){let a=fields(b),payload=one(a,4);return only(a,[1,2,4,7,9])&&val(one(a,1,0),16)&&val(one(a,2,0),kind)&&payload&&!!typed(payload.data,'AdFeedInfo')}
function detailAd(b){let a=fields(b),s=one(a,2);if(!s||!only(a,[1,2,3,5,6]))return false;let x=fields(s.data),l=one(x,5);if(!l||!only(x,[1,2,4,5,8,11]))return false;let y=fields(l.data),block=one(y,1);return y.length===1&&block&&adBlock(block.data,3)}
function moduleAd(b){let a=fields(b),w=one(a,10);if(a.length!==1||!w)return false;let m=fields(w.data),v=one(m,2);if(!v||!val(one(m,1,0),1)||!only(m,[1,2]))return false;let d=typed(v.data,'Module');if(!d)return false;let ds=fields(d),sec=one(ds,2);if(!sec||!only(ds,[1,2,3,6]))return false;let sf=fields(sec.data),ls=one(sf,5);if(!ls||!only(sf,[4,5,8]))return false;let items=fields(ls.data),b1=one(items,1);return items.length===1&&b1&&adBlock(b1.data,3)}
function carouselAd(b){let a=fields(b),w=one(a,10);if(!w||!exact(one(a,2),'_ad_insert_mix_block')||!only(a,[1,2,10]))return false;let m=fields(w.data),v=one(m,2);if(!v||!val(one(m,1,0),2)||!only(m,[1,2]))return false;let d=typed(v.data,'Block');return !!d&&adBlock(d,1)}
function adExt(b){let a=fields(b),v=one(a,2);if(!only(a,[1,2])||!val(one(a,1,0),5)||!v||!typed(v.data,'AdResponseInfo'))return false;let av=fields(v.data);return cat(a.map(x=>x===v?ld(2,one(av,1).raw):x.raw))}
// Apply only observed schema paths. Unknown fields and unrelated subtrees keep original wire bytes.
function rewritePath(b,path,pred,depth=0){let a=fields(b),n=0,out=[];for(let x of a){if(x.f!==path[depth]||x.w!==2){out.push(x.raw);continue}if(depth===path.length-1){let yes=false;try{yes=pred(x.data)}catch{}if(yes){n++;if(yes instanceof Uint8Array)out.push(ld(x.f,yes))}else out.push(x.raw)}else{let r;try{r=rewritePath(x.data,path,pred,depth+1)}catch{}if(r&&r.n){out.push(ld(x.f,r.b));n+=r.n}else out.push(x.raw)}}return {b:n?cat(out):b,n}}
function trpc(raw){let zipped=gz(raw),b=zipped?unzip(raw):raw;if(be(b,0,2)!==0x0930||be(b,4,4)!==b.length)fail();let h=16+be(b,8,2);need(b,0,h);fields(b.subarray(16,h));fields(b.subarray(h));return{zipped,b,h,body:b.subarray(h)}}
function pbClean(raw,opt){let f=trpc(raw),b=f.body,count=0;const rules=[];if(opt.detail)rules.push([[1],detailAd],[[4,1],adExt]);if(opt.feed)rules.push([[1,2,1],moduleAd],[[1,2,1,4,2,1],carouselAd],[[8,1],adExt]);for(let [path,pred] of rules){let r=rewritePath(b,path,pred);b=r.b;count+=r.n}diag.removed=count;if(!count)return raw;fields(b);let res=cat([f.b.subarray(0,f.h),b]);put(res,4,res.length);let out=f.zipped?zip(res):res;trpc(out);return out}
function jce(b){let p=0,budget=LIM;function hd(){need(b,p,1);let s=p,x=b[p++],tag=x>>4,t=x&15;if(tag===15){need(b,p,1);tag=b[p++]}return {s,tag,t}}
function int(h){if(h.t===12)return 0;let n=[1,2,4,8][h.t];if(!n)fail();need(b,p,n);let v=0n;for(let i=0;i<n;i++)v=v*256n+BigInt(b[p+i]);if(b[p]&128)v-=1n<<BigInt(n*8);p+=n;return v}
function size(){let h=hd();if(h.tag!==0)fail();let n=Number(int(h));if(!Number.isSafeInteger(n)||n<0||n>MAX)fail();return n}
function field(d){if(d>48||--budget<0)fail();let h=hd(),x={tag:h.tag,t:h.t},t=h.t;function take(n){need(b,p,n);let data=b.subarray(p,p+n);p+=n;return data}
if(t<=3||t===12)x.value=int(h);else if(t===4||t===5)take(t===4?4:8);else if(t===6||t===7)x.data=take(t===6?be(take(1),0,1):be(take(4),0,4));else if(t===8||t===9){let n=size();if(n>LIM||n*(t===8?2:1)>budget)fail();x.children=[];for(let i=0;i<n*(t===8?2:1);i++){let c=field(d+1);if(c.t===11)fail();x.children.push(c)}}else if(t===10){x.children=[];while(true){let c=field(d+1);if(c.t===11)break;x.children.push(c)}}else if(t===13){let v=hd();if(v.tag!==0||v.t!==0)fail();x.data=take(size())}else if(t!==11)fail();x.raw=b.subarray(h.s,p);return x}
let a=[];while(p<b.length){let x=field(0);if(x.t===11)fail();a.push(x)}return a}
const jhead=(tag,t)=>Uint8Array.from(tag<15?[tag*16+t]:[240+t,tag]);
function ji(n){if(n<0||n>0x7fffffff)fail();if(n===0)return Uint8Array.of(12);if(n<128)return Uint8Array.of(0,n);if(n<32768)return Uint8Array.of(1,n>>8,n&255);let b=new Uint8Array(5);b[0]=2;put(b,1,n);return b}
const jlist=(tag,xs)=>cat([jhead(tag,9),ji(xs.length),...xs]);
const jbytes=(tag,b)=>cat([jhead(tag,13),Uint8Array.of(0),ji(b.length),b]);
function jstr(tag,b){if(b.length<256)return cat([jhead(tag,6),Uint8Array.of(b.length),b]);let n=new Uint8Array(4);put(n,0,b.length);return cat([jhead(tag,7),n,b])}
const jo=(a,tag,t)=>{let x=a.filter(x=>x.tag===tag&&x.t===t);return x.length===1?x[0]:null};
function jframe(raw){if(raw[0]!==19||be(raw,1,4)!==raw.length||raw[raw.length-1]!==3)fail();let gzAt=[];for(let i=60;i<Math.min(140,raw.length-4);i++)if(gz(raw.subarray(i)))gzAt.push(i);if(gzAt.length!==1)fail();let g=gzAt[0],inner=unzip(raw.subarray(g,-1));if(inner[0]!==38||be(inner,1,4)!==inner.length||inner[inner.length-1]!==40||be(raw,g-4,4)!==inner.length)fail();let top=jce(inner.subarray(16,-1)),body=jo(top,1,13);if(!body)fail();return{cmd:be(raw,8,3),g,inner,top,body,fs:jce(body.data)}}
function jb(raw,f,xs){let data=cat(xs);jce(data);let inner=cat([f.inner.subarray(0,16),...f.top.map(x=>x===f.body?jbytes(x.tag,data):x.raw),Uint8Array.of(40)]);put(inner,1,inner.length);let pre=raw.slice(0,f.g);put(pre,pre.length-4,inner.length);let out=cat([pre,zip(inner),Uint8Array.of(3)]);put(out,1,out.length);jframe(out);return out}
function adKeys(fs,found=new Set(),d=0){if(d>20)fail();for(let x of fs){if(x.data&&(x.t===6||x.t===7)){for(let k of ['ad_prepost_mix_exposure','ad_prepost_mix_click','ad_creative_id','ad_duration','ad_vid','ad_is_empty'])if(ascii(x.data,k))found.add(k)}if(x.children)adKeys(x.children,found,d+1)}return found}
function isRealAd(x){if(x.t!==10||!x.children)return false;let type=jo(x.children,0,0),b=jo(x.children,1,13);if(!type||Number(type.value)!==4||!b)return false;let k=adKeys(jce(b.data));return ['ad_prepost_mix_exposure','ad_creative_id','ad_duration','ad_vid'].every(v=>k.has(v))}
function jclean(raw,opt){let f=jframe(raw);diag.command=f.cmd;if(f.cmd===129278&&opt.video){let list=jo(f.fs,2,9);if(!list){diag.result="no_ad_list";return raw}diag.adList=list.children.length;let filtered=list.children.filter(x=>!isRealAd(x));diag.removed=list.children.length-filtered.length;if(filtered.length===list.children.length)return raw;return jb(raw,f,f.fs.map(x=>x===list?jlist(x.tag,filtered.map(y=>y.raw)):x.raw))}
if(f.cmd===129513&&(opt.splash||opt.feedcache||opt.videocache||opt.splashquic||opt.splashlocal)){let j=jo(f.fs,1,7);if(!j)return raw;let v=JSON.parse(decodeUtf8(j.data)),s=v.splashConfig,fc=v.feedAdConfig,vc=v.insideVideoAdConfig,changed=false;
function flag(o,k,value){if(o&&typeof o==='object'&&typeof o[k]==='boolean'&&o[k]!==value){o[k]=value;changed=true}}
if(opt.splash&&s&&typeof s.enableHotLaunchSplashAd==='boolean'&&typeof s.splashAdClose==='boolean'){flag(s,'enableHotLaunchSplashAd',false);flag(s,'splashAdClose',true)}
if(opt.feed&&opt.feedcache)flag(fc,'enableFilterCachedFeedsAd',true);
if(opt.video&&opt.videocache)flag(vc,'enableVideoCache',false);
if(opt.splash&&opt.splashquic)flag(s,'isQuicNetworkFrame',false);
// Native QADAdConfigManager.disableLocalOrderSelection, observed boolean, independent toggle.
if(opt.splashlocal)flag(s,'disableLocalOrderSelection',true);
if(!changed)return raw;diag.configChanged=true;return jb(raw,f,f.fs.map(x=>x===j?jstr(x.tag,encodeUtf8(JSON.stringify(v))):x.raw))}
return raw}
function decodeUtf8(b){let s='';for(let i=0;i<b.length;i++){let x=b[i];if(x<128)s+=String.fromCharCode(x);else {let n=x>=240?3:x>=224?2:1;let v=x&((1<<(6-n))-1);for(let j=0;j<n;j++){if(++i>=b.length||(b[i]&192)!==128)fail();v=(v<<6)|(b[i]&63)}s+=String.fromCodePoint(v)}}return s}
function encodeUtf8(s){let a=[];for(let c of s){let v=c.codePointAt(0);if(v<128)a.push(v);else if(v<2048)a.push(192|(v>>6),128|(v&63));else if(v<65536)a.push(224|(v>>12),128|((v>>6)&63),128|(v&63));else a.push(240|(v>>18),128|((v>>12)&63),128|((v>>6)&63),128|(v&63))}return Uint8Array.from(a)}
let done={};let diagnostic=false;try{let raw=$response.body,u=$request.url||'',args=$argument||{};let on=k=>args[k]===true||args[k]==='true'||args[k]===1||args[k]==='1';diagnostic=Object.prototype.hasOwnProperty.call(args,'diagnostic')?on('diagnostic'):true;diag.argsKind=typeof $argument;let opt={detail:on('detail'),feed:on('feed'),video:on('video'),splash:on('splash'),feedcache:on('feedcache'),videocache:on('videocache'),splashquic:on('splashquic'),splashlocal:on('splashlocal')};diag.input=raw instanceof Uint8Array?raw.length:0;diag.output=diag.input;diag.bodyKind=raw instanceof Uint8Array?'binary':typeof raw;diag.http=Number($response.status||$response.statusCode)||0;diag.flags=opt;if(raw instanceof Uint8Array&&raw.length&&raw.length<=MAX&&Number($response.status||$response.statusCode)===200&&$request.method==='POST'){let b=raw;if(/^https?:\/\/i\.video\.qq\.com\/(?:\?.*)?$/i.test(u)&&(opt.detail||opt.feed)){diag.kind='PB';diag.result='checked';b=pbClean(raw,opt)}else if(/^https?:\/\/(?:iacc\.qq\.com|iconn-acc\.video\.qq\.com)\/(?:\?.*)?$/i.test(u)&&(opt.video||opt.splash||opt.feedcache||opt.splashlocal)){diag.kind='JCE';diag.result='checked';b=jclean(raw,opt)}if(b!==raw){done={body:b};diag.changed=true;diag.output=b.length;diag.result='modified'}}else diag.result='unavailable_or_not_eligible'}catch(e){diag.result='parse_or_runtime_error';diag.errorType=e instanceof Error?e.name:'unknown';diag.changed=false;diag.output=diag.input;done={}}if(diagnostic)try{
 const endpoint=typeof $request==='object'&&/^https?:\/\/(?:iacc\.qq\.com|iconn-acc\.video\.qq\.com)\//i.test($request.url||'')?'JCE':'PB';
 const flags=Object.keys(diag.flags||{}).filter(k=>diag.flags[k]).join(',')||'none';
 const origin=(typeof $request==='object'&&/^https?:\/\/iconn-acc\.video\.qq\.com\//i.test($request.url||''))?'cloud':endpoint==='JCE'?'primary':'feed';
 const marker='V3.0-observe; '+endpoint+'; route='+origin+'; cmd='+String(diag.command??'-')+'; result='+diag.result+'; body='+String(diag.bodyKind??'-')+'; in='+diag.input+'; out='+diag.output+'; removed='+diag.removed+'; list='+String(diag.adList??'-')+'; http='+String(diag.http??0)+'; flags='+flags+'; args='+String(diag.argsKind??'-');
 if($response.headers&&typeof $response.headers==='object'){
  const headers=Object.assign({},$response.headers);
  headers['X-Dot-TXV-Diagnostic']=marker;
  try{
   const prefix='dot.txvideo.v28.',probe=prefix+'probe',play=prefix+'129278',config=prefix+'129513';
   let ok=$persistentStore.read(probe)==='ok';
   if(!ok)ok=$persistentStore.write('ok',probe)===true&&$persistentStore.read(probe)==='ok';
   const stamp=new Date(Date.now()+8*3600*1000).toISOString().slice(0,19).replace('T',' ');
   if(diag.command===129278)$persistentStore.write(stamp+'; route='+origin+'; '+diag.result+'; list='+String(diag.adList??'-')+'; removed='+diag.removed+'; in='+diag.input+'; out='+diag.output,play);
   if(diag.command===129513)$persistentStore.write(stamp+'; route='+origin+'; '+diag.result+'; in='+diag.input+'; out='+diag.output,config);
   headers['X-Dot-TXV-Store']=ok?'ok':'failed';
   headers['X-Dot-TXV-Last-Play']=String($persistentStore.read(play)||'none');
   headers['X-Dot-TXV-Last-Config']=String($persistentStore.read(config)||'none');
   // Native normal-mode observations from the separate request-side hook.
   // No original request or response data are included.
   const obsPrefix='dot.txvideo.v29.';
   headers['X-Dot-TXV-Sent-Play']=String($persistentStore.read(obsPrefix+'sent.129278')||'none');
   headers['X-Dot-TXV-Sent-Preload']=String($persistentStore.read(obsPrefix+'sent.89205')||'none');
   headers['X-Dot-TXV-Last-Request']=String($persistentStore.read(obsPrefix+'last-request')||'none');

  }catch{headers['X-Dot-TXV-Store']='unavailable'}
  done.headers=headers;
 }
 console.log('TXV2.9 '+JSON.stringify(diag))
}catch{}
$done(done)
})();
