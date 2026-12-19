'use strict';
const a=require('node:assert/strict');
const test=require('node:test');
const {resolve}=require('node:path');
const {transform,diagnose}=require(resolve(process.argv[2]));
const {req,known,ordinary,meta}=require('./fixtures.json');
const j=JSON.stringify;
const hide={hideAds:true},both={hideAds:true,rebuild:true};
test('scope: exact authority, path, method and status, benign query allowed',()=>{
 const s=j({items:[known]});
 for(const q of [
  {...req,method:'POST'}, {...req,status:201}, {...req,status:'200'},
  ...['http://api.example.invalid/v3/detail','https://api.example.invalid:444/v3/detail',
  'https://api.example.invalid.example/v3/detail','https://login@api.example.invalid/v3/detail',
  'https://api.example.invalid/v3/detail-near','https://api.example.invalid/v3/detail/',
  'https://api.example.invalid/other?q=/v3/detail','https://api.example.invalid/other/../v3/detail'].map(url=>({...req,url}))
 ])a.equal(transform(q,s,hide),s,j(q));
 a.equal(transform(req,s,hide),'{"items":[]}');
});
test('off or non-boolean options preserve bytes',()=>{
 const s=' { "items": [ '+j(known)+' ] , "id":9223372036854775807 }\n';
 for(const o of [undefined,null,{}, {hideAds:false,rebuild:false},{hideAds:1,rebuild:'true'}]) a.equal(transform(req,s,o),s);
});
test('strict target and negative forms stay in their original order',()=>{
 const keep=[ordinary,{...known,promotion:null},{...known,promotion:[]},{...known,promotion:{}},{...known,ad:'1'},{...known,slot:'other'},{...known,ad:true},0,null];
 const s=j({items:[keep[0],known,...keep.slice(1)],marker:7});
 a.deepEqual(JSON.parse(transform(req,s,hide)),{items:keep,marker:7});
});
test('all four option states, rebuild before hide; backup preserved',()=>{
 const orig={items:[known,{id:'live'}],backup:[{id:'from-backup'},known,ordinary],page:{cursor:'next'}};
 for(const h of [false,true])for(const r of [false,true]){
   const out=transform(req,j(orig),{hideAds:h,rebuild:r});
   const items=(r?orig.backup:orig.items).filter(v=>!h||v.id!=='ad');
   a.deepEqual(JSON.parse(out),{...orig,items});
   a.equal(transform(req,out,{hideAds:h,rebuild:r}),out);
 }
});
test('empty backup is a list, missing/null/non-array backup leaves source list',()=>{
 const empty={items:[ordinary],backup:[]};
 a.deepEqual(JSON.parse(transform(req,j(empty),both)),{...empty,items:[]});
 for(const b of [undefined,null,'text',false,{}]){
  const initial={items:[ordinary,known],backup:b};
  a.equal(transform(req,j(initial),both),j({items:[ordinary],backup:b}));
 }
});
test('preserve arbitrary-size and signed numeric spellings plus navigation and unrelated bytes',()=>{
 const normal='{"id":922337203685477580712301234567890,"negative":-9007199254740995,"signedZero":-0,"exp":1.23e+400,"huge":"9007199254740999","nav":"app://show/\\u0022x\\u0022"}';
 const before='{\n "head":9007199254740993,\n "items": ';
 const after=', "backup": [ '+normal+' ], "cursor":"q" }\n';
 const raw=before+'['+j(known)+','+normal+']'+after;
 a.equal(transform(req,raw,hide),before+'['+normal+']'+after);
 a.equal(transform(req,raw,both),before+'[ '+normal+' ]'+after);
});
test('escaped keys, exact numeric 1 and fractional false positives',()=>{
 const sponsor=j(known).replace('"kind"','"k\\u0069nd"');
 const near=sponsor.replace('"ad":1','"ad":1.000000000000000000000000001');
 const exact=sponsor.replace('"ad":1','"ad":10e-1');
 a.equal(transform(req,'{"\\u0069tems":['+near+','+exact+']}',hide),'{"\\u0069tems":['+near+']}');
});
test('malformed body, invalid root and invalid items preserve bytes',()=>{
 for(const s of ['{malformed','{"items":[1,]}','{"items":[01]}','{"items":[]} garbage','{"items":[],"bad":"\\q"}','null','[]','1','{"items":null,"backup":[]}','{"items":{},"backup":[]}','{"backup":[]}']){
  a.equal(transform(req,s,both),s,s);
 }
});
test('diagnose independently scopes each response, excludes header-only and missing evidence',()=>{
 const E=(id,others)=>({id,...meta,...others});
 const input=[
  E('a',{bodyRewrite:true,scripts:[]}),E('b',{headerRewrite:true,scripts:[]}),
  E('c',{bodyRewrite:true}),E('d',{scripts:['someone-else']}),
  E('e',{scripts:['someone-else','target']}),E('f',{enabled:false,scripts:['target'],bodyRewrite:true}),
  E('g',{versionVerified:false,scripts:['someone-else']}),E('h',{pathMatched:false,scripts:['target']}),
  E('i',{scripts:[],bodyRewrite:false}),E('j',{scripts:[null],bodyRewrite:true}),
  E('k',{scripts:['target']}),E('l',{versionVerified:false,scripts:[],bodyRewrite:true}),E('m',{scripts:['unrelated']})
 ];
 const result=['body-conflict','insufficient','insufficient','other-script','target-recorded','insufficient','insufficient','insufficient','insufficient','insufficient','target-recorded','insufficient','other-script'];
 a.deepEqual(diagnose(input),input.map(({id},i)=>({id,result:result[i]})));
 a.deepEqual(diagnose([...input].reverse()),input.map(({id},i)=>({id,result:result[i]})).reverse());
 a.deepEqual(diagnose([]),[]);
});
