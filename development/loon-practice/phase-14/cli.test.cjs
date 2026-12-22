'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{spawnSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
test('preflight CLI redacts paths and explicit mock routes',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'loon-cli-test-'));
 try{
   const f=path.join(tmp,'owned-fake-a.plugin'),g=path.join(tmp,'owned-fake-b.plugin');
   const guard='$'+'{url} ~= '+String.raw`/^https:\/\/demo\.invalid\/p$/`;
   fs.writeFileSync(f,'[Rewrite]\nresponse if '+guard+' then response.json.jq(".")');
   fs.writeFileSync(g,'[Script]\nresponse if '+guard+' then script("private-display.js")');
   const run=(...args)=>spawnSync(process.execPath,[path.join(__dirname,'cli.cjs'),...args],{encoding:'utf8'});
   const r=run('--fail-high',f,g);a.equal(r.status,2);a.match(r.stdout,/body-writer-suppresses-script/);a.doesNotMatch(r.stdout,/owned-fake|demo\.invalid|private-display/);
   a.equal(run(f,g).status,0);a.equal(run('--invalid',f).status,64);
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
