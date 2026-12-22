'use strict';
// Only use authorized private input files. Output is transient private data; do NOT commit it.
const fs=require('node:fs'),path=require('node:path');const [dir,outPath]=process.argv.slice(2);
if(!dir||!outPath)throw Error('authorized private input and output required');
const picks=['1306_1797239088276.har','1308_1797239518208.har','1322_1797311272795.har'];let out=[];
for(const n of picks){const file=JSON.parse(fs.readFileSync(path.join(dir,n),'utf8'));for(const e of file.log.entries){const u=new URL(e.request.url);if(u.hostname!=='bbs.mobileapi.hupu.com'||!u.pathname.endsWith('/bbsallapi/recommend/v2/getRecommendList'))continue;
const c=e.response.content,b=c.encoding==='base64'?c.text:Buffer.from(c.text).toString('base64');const headers=Object.fromEntries(e.response.headers.map(h=>[h.name,h.value]));const reqHeaders=Object.fromEntries(e.request.headers.filter(h=>/^(range|if-|cache-control)/i.test(h.name)).map(h=>[h.name,h.value]));
out.push({req:{url:e.request.url,method:e.request.method,headers:reqHeaders},res:{status:e.response.status,headers,body:b,h2_trailers:{}}});}}
if(out.length!==5)throw Error('fixture count');fs.writeFileSync(outPath,JSON.stringify(out),{mode:0o600});
