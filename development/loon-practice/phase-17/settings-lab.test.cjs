'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'), {runInNewContext}=require('node:vm');
const fixture=(name)=>readFileSync(__dirname+'/'+name,'utf8');
const run=(args)=>{const logs=[];let done=0;
  runInNewContext(fixture('settings-lab.js'),{$argument:args,console:{log:(x)=>logs.push(JSON.parse(x))},$done:()=>done++});
  assert.equal(done,1); assert.equal(logs.length,1); return logs[0];
};
test('static plugin is manually invoked; defaults and argument declarations agree',()=>{
  const p=fixture('settings-lab.plugin');
  assert.match(p,/^master = switch,false,/m);
  assert.match(p,/^limit = select,1,3,5,type=number,/m);
  const names=[...p.matchAll(/\$\{(\w+)\}/g)].map(x=>x[1]);
  assert.deepEqual(names,['master','banner','badge','limit','verbose']);
  for(const name of names)assert.match(p,new RegExp('^'+name+' = ','m'));
  assert.match(p,/^generic then script\("settings-lab.js"/m);
  assert.doesNotMatch(p,/^\[(MitM|Rewrite|Rule)\]|^\s*(request|response|cron)\s/m);
});
test('master off masks independent choices',()=>{
  assert.deepEqual(run({master:false,banner:'on',badge:'on',limit:5,verbose:true}),{master:false,banner:false,badge:false,limit:1});
});
test('default and explicit choices differ',()=>{
  assert.deepEqual(run({master:true,banner:'inherit',badge:'inherit',limit:1,verbose:true}),{master:true,banner:false,badge:true,limit:1});
  assert.deepEqual(run({master:true,banner:'on',badge:'off',limit:5,verbose:true}),{master:true,banner:true,badge:false,limit:5});
});
test('wrong types and unknown values are not enabled or logged',()=>{
  assert.deepEqual(run(null),{master:false});
  assert.deepEqual(run({master:'true',verbose:1,banner:'on'}),{master:false});
  assert.deepEqual(run({master:true,banner:'ON',badge:7,limit:'5',verbose:true}),{master:true,banner:false,badge:false,limit:1});
});
test('fresh VM binds current arguments without relying on globals',()=>{
  const base={master:true,verbose:true,banner:'off',badge:'inherit',limit:3};
  assert.equal(run(base).banner,false);
  assert.equal(run({...base,banner:'on'}).banner,true);
  assert.equal(run(base).banner,false);
});
