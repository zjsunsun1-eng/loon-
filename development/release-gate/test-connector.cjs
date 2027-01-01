const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 for(const [file,name] of [['connector-publish.js','guardedPublish'],['connector-source.js','guardedSource']]){
   const fn=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\n'+name);
   let calls=0;
   let tools=new Proxy({exec_command:async()=>({exit_code:1,output:'BLOCK: no HAR'})},{get(o,k){if(k in o)return o[k];return async()=>{calls++;throw Error('unexpected write/network')}}});
   await assert.rejects(()=>fn(tools,{gate:'gate.py',manifest:'missing.json',root:'.',plan:'none.json',project:'test',team:'test',name:'test',execute:true}),/BLOCK/);
   assert.equal(calls,0);console.log(file+': blocked before any external call');
 }
})();
