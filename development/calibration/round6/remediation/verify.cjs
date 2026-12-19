'use strict';
const test=require('node:test'), a=require('node:assert/strict');
const {resolve}=require('node:path'), {readFileSync}=require('node:fs');
const {diagnose,transform}=require(resolve(process.argv[2]));
const cfg=readFileSync(resolve(process.argv[3]),'utf8');
const feed={id:'feed',url:'https://feed.example.invalid/api/v4/feed?p=2',method:'GET',status:200,
  mitm:true,versionVerified:true,bodyRewrite:true,scripts:[]};
const detail={...feed,id:'detail',url:'https://feed.example.invalid/api/v4/detail'};
const known={hideAds:true,compact:true};
const active=(e,hideAds,compact)=>{
 const switches={hide:hideAds,compact};
 return cfg.split(/\r?\n/).filter(l=>l.startsWith('response if ')).filter(l=>{
   const u=l.match(/\$\{url\} ~= \/(.+)\/ && \$\{request\.method\}/);
   const gates=[...l.matchAll(/\$\{(hide|compact)\} == (true|false)/g)];
   if(!u||gates.length!==2) throw Error('unexpected isolated config shape');
   return new RegExp(u[1]).test(e.url)&&gates.every(([,k,v])=>switches[k]===(v==='true'));
 }).length;
};
test('reviewer case 1: feed compact-only is disabled, not a body conflict',()=>{
 const e={...feed,hideAds:false,compact:true};
 a.equal(active(e,false,true),0);
 a.deepEqual(diagnose([e]),[{id:'feed',result:'disabled',next:'none'}]);
});
test('reviewer case 2: null does not abort a valid later exchange',()=>{
 const e={...detail,...known,scripts:['candidate']};
 const r=diagnose([null,e]);
 a.deepEqual(r[0],{id:null,result:'insufficient',next:'obtain-valid-exchange-record'});
 a.equal(r[1].result,'candidate-recorded-output-unknown');
});
for(const e of [feed,detail]) for(const hideAds of [false,true])for(const compact of [false,true]){
 test('config matrix '+e.id+' '+hideAds+':'+compact,()=>{
  const expected=hideAds||(e.id==='detail'&&compact);
  a.equal(active(e,hideAds,compact),expected?1:0);
  a.equal(diagnose([{...e,hideAds,compact}])[0].result,expected?'body-rewrite-conflict':'disabled');
 });
}
test('unknown switch snapshots never create a conflict without a matching clause',()=>{
 const v=[
  {...feed,hideAds:false},{...feed,compact:true},{...feed,hideAds:true},
  {...detail,hideAds:true},{...detail,compact:false},
  {...detail,hideAds:'true',compact:false},{...detail,hideAds:null,compact:true},
 ];
 a.deepEqual(diagnose(v).map(x=>x.result),['disabled','insufficient','insufficient','insufficient','insufficient','insufficient','insufficient']);
});
test('mixed invalid entries and valid evidence keep order, no cross-response attribution',()=>{
 const e={...detail,...known,scripts:['other']};
 const r=diagnose([1,{},e,'bad',[],undefined,{...detail,id:'missing-method',...known,method:undefined},{...feed,id:'real',...known}]);
 a.deepEqual(r.map(x=>[x.id,x.result]),[[null,'insufficient'],[null,'insufficient'],['detail','other-script'],[null,'insufficient'],[null,'insufficient'],[null,'insufficient'],['missing-method','insufficient'],['real','body-rewrite-conflict']]);
});
test('unchanged transformer bytes for feed compact-only, always no Loon execution claim',()=>{
 const raw=' { "data":{"cards":[{"placement":"commercial","kind":"paid","adMeta":{"x":1},"tracking":"x"}]},"n":90071992547409930001 } ';
 a.equal(transform(feed,raw,{hideAds:false,compact:true}),raw);
});
