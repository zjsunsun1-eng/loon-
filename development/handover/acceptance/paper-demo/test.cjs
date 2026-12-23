const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('candidate.js','utf8');
const plugin=fs.readFileSync('candidate.plugin','utf8'), rollback=fs.readFileSync('rollback.plugin','utf8');
const entries=JSON.parse(fs.readFileSync('synthetic.har')).log.entries;
const normalize=entries=>Object.fromEntries(entries.map(h=>[h.name,h.value]));
function execute(entry,arg=true,config=plugin){
 const declaredHost=config.match(/^hostname = (.+)$/m)?.[1];
 const req=entry.request,res=entry.response,body=res.content.text;
 const match=config.match(/~= \/(.*)\/ && \$\{request.method\}/)?.[1];
 if(new URL(req.url).hostname!==declaredHost||!match||!new RegExp(match).test(req.url)||req.method!=='GET'||res.status!==200||!arg)return body;
 let done=0, result;
 const ctx={$argument:{hide_demo:arg},$request:{url:req.url,method:req.method,headers:normalize(req.headers)},$response:{status:res.status,headers:normalize(res.headers),body},$done(value){done++;result=value}};
 vm.runInNewContext(script,ctx,{timeout:1000});
 assert.equal(done,1);
 return result.body??body;
}
for(const e of entries){
 assert.equal(execute(e),e._expected,e._case);
 assert.equal(execute(e,false),e.response.content.text,e._case+' off');
 assert.equal(execute(e,true,rollback),e.response.content.text,e._case+' rollback');
}
const pos=entries[0];
const faulty=plugin.replace('hostname = api.paper-demo.invalid','hostname = wrong.paper-demo.invalid');
assert.equal(execute(pos,true,faulty),pos.response.content.text);
assert.notEqual(execute(pos,true,faulty),pos._expected); // injected fault proven
assert.equal(execute(pos),pos._expected);
console.log(entries.length+' synthetic HAR entries passed; '+entries.length+' switch off; '+entries.length+' rollback; injected missing-MitM detected, restoration verified.');
