const assert=require('node:assert/strict'),fs=require('node:fs'),f=require('./wechat-ui-v1.0.js');
let count=0;
const ok=(v,m)=>{assert.ok(v,m);count++};
const url='https://mp.weixin.qq.com/s?example=1', hdr={'Content-Type':'text/html; charset=UTF-8'};
const fixture='<!doctype html><html><head><meta charset="utf-8"></head><body id="activity-detail"><div id="js_content"><p>body</p></div></body></html>';
const keys=Object.keys(f.GROUPS);
for(let i=0;i<2**keys.length;i++){
  const opts=Object.fromEntries(keys.map((k,j)=>[k,!!(i&(1<<j))]));
  const v=f.transform(url,200,fixture,opts,hdr);
  ok(i===0?v===fixture:v!==fixture,'enabled '+i);
  for(const k of keys)ok(v.includes('/* '+k+' */')===opts[k],k);
  if(i) {
    ok(v.replace(/\n<style data-loon-wechat-ui-v1="1">[\s\S]*?<\/style>\n/,'')===fixture,'exact unmodified source');
    ok(f.transform(url,200,v,opts,hdr)===v,'idempotence');
  }
}
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const v of [
  ['https://mp.weixin.qq.com/mp/getainfo',200,fixture,hdr],
  ['https://mp.weixin.qq.com/something',200,fixture,hdr],
  ['https://mp.weixin.qq.com.evil/s',200,fixture,hdr],
  [url,404,fixture,hdr],
  [url,200,fixture,{'content-type':'application/json'}],
  [url,200,fixture.replace('js_content','other'),hdr],
  [url,200,fixture.replace('activity-detail','other'),hdr],
  [url,200,'BSDIFF40'+fixture,hdr],
  [url,200,'<!doctype html><html><head></head><body>验证</body></html>',hdr],
  [url,200,fixture.replace('</body>',''),hdr]
])ok(f.transform(v[0],v[1],v[2],all,v[3])===v[2],'pass through');
for(const v of [null,undefined,{},'true',[],{wx_album:'false'},{wx_album:'unrecognized'}])ok(f.transform(url,200,fixture,v,hdr)===fixture,'fail closed');
for(const v of ['true','1',1,true])ok(f.transform(url,200,fixture,{wx_ai:v},hdr).includes('js_ai_summary_entry'),'typed args');
const har=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).log.entries;let real=0;
for(const e of har){
 const c=e.response.content,src=c.encoding==='base64'?Buffer.from(c.text||'','base64').toString('utf8'):c.text||'';
 const h=Object.fromEntries(e.response.headers.map(x=>[x.name,x.value]));
 const out=f.transform(e.request.url,e.response.status,src,all,h);
 if(out!==src){real++;ok(out.replace(/\n<style data-loon-wechat-ui-v1="1">[\s\S]*?<\/style>\n/,'')===src,'actual byte preservation');
 ok(f.transform(e.request.url,e.response.status,out,all,h)===out,'actual idempotent');ok(Object.entries(h).some(([k,v])=>k.toLowerCase()==='content-security-policy'&&/style-src[^;]*'unsafe-inline'/.test(v)),'actual CSS policy permits inline styles');}
 else ok(out===src,'actual unrelated passthrough');
}
ok(real===2,'2 actual HTML only');
console.log(JSON.stringify({assertions:count,real_requests:har.length,modified:real,unmodified:har.length-real,combinations:2**keys.length}));
