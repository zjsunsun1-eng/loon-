const fs=require('node:fs'), assert=require('node:assert/strict');
const plugin=fs.readFileSync(process.argv[2]||'safari-google-search.plugin','utf8');
const line=plugin.split('\n').find(x=>x.startsWith('request if '));
assert.match(line,/^request if \$\{fix_safari_google_search\} == true && \$\{request\.method\} == "GET" && \$\{url\} ~= /);
const match=line.match(/~= \/(.*)\/ as route then redirect\(302, "https:\/\/www\.google\.com\$\{route\.1\}"\)$/);assert.ok(match);
const rx=new RegExp(match[1]);let asserts=0;
function apply(method,url,enabled=true){
 if(method!=='GET'||!enabled)return null;
 const m=rx.exec(url);return m?{status:302,location:'https://www.google.com'+m[1]}:null;
}
const positive=['/search','/search?','/search?q=test','/search?q=%E6%B8%AC%E8%A9%A6&ie=UTF-8&oe=UTF-8&hl=zh-hans-cn&client=safari','/search?q=a+b&oq=a%20b&x=&x=2','/search?x=%26%2F%3D&q=abc','/search?q=%E4%B8%AD%23%E6%96%87','/search?q=x%2By%26z'];
for(const suffix of positive){
 const src='https://www.google.cn'+suffix, dest='https://www.google.com'+suffix;
 assert.deepEqual(apply('GET',src),{status:302,location:dest});assert.equal(apply('GET',dest),null);assert.equal(apply('GET',src,false),null);asserts+=3;
 for(const verb of ['POST','HEAD','PUT','DELETE']){assert.equal(apply(verb,src),null);asserts++;}
}
const negative=['https://www.google.cn/searchx?q=abc','https://www.google.cn/search/','https://www.google.cn/','https://www.google.cn/intl/zh-CN_cn/landing/cnexp/view-results.js','https://www.google.cn/complete/search','https://clients1.google.com/complete/search','https://www.google.com/search?q=abc','https://google.cn/search?q=abc','https://foo.www.google.cn/search','https://www.google.cn.evil.invalid/search','http://www.google.cn/search','https://www.google.cn:444/search','https://other.invalid/?v=https://www.google.cn/search','https://www.google.cn/search#fragment','https://www.google.cn@evil.invalid/search'];
for(const n of negative){assert.equal(apply('GET',n),null);asserts++;}
assert.equal(plugin.match(/^request if /gm)?.length,1);assert.equal(plugin.match(/^hostname = www\.google\.cn$/gm)?.length,1);
assert.doesNotMatch(plugin,/^\[(Rule|Script|General|Host|Proxy|DNS)\]/m);asserts+=3;
if(process.argv[3]){
 const es=JSON.parse(fs.readFileSync(process.argv[3],'utf8')).log.entries;
 const n=es.filter(e=>apply(e.request.method,e.request.url));
 assert.equal(es.length,29);assert.equal(n.length,1);assert.equal(n[0].response.status,304);
 const target=n[0],trans=apply(target.request.method,target.request.url);
 assert.equal(trans.location.slice('https://www.google.com'.length),target.request.url.slice('https://www.google.cn'.length));
 assert.equal(es.filter(e=>e.request.url.startsWith('https://clients1.google.com/')&&apply(e.request.method,e.request.url)).length,0);asserts+=5;
 console.log('actual private HAR: 29 entries, 1 exact redirect, 28 untouched; original request query not included');
}
console.log(asserts,'offline assertions PASS; simulated Rewrite before origin/cache response, not Loon engine');
