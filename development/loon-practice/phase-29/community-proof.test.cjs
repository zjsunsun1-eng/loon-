'use strict';
const P=require('node:assert/strict'),core=require('./community-content.js'),proof=require('./community-proof.cjs');
const p='{"id":"p","kind":"partner-offer","placement":"partner-rail","campaign":{"disclosure":"paid-placement","source":"community-board"},"safety":{"official":false,"emergency":false},"navigation":null,"images":[],"comments":null}';
const a='{"id":"a","ref":"nav:card","int":9007199254740993,"zero":-0,"giant":1e400,"title":"\\u6587"}';
const b='{"id":"b","refs":{"x":[1,2]},"int":9007199254740991}';
const x=p.replace('"official":false','"official":true'), y=p.replace('"images":[]','"images":["ref"]');
const bundle=(e,r)=>'{"archives":['+r.join(',')+'],"untouched":[-0,9007199254740999],"events":['+e.join(',')+']}';
const line=(stream,row,eol='\n',extra='')=>'{"stream":"'+stream+'","record":'+row+extra+'}'+eol;
const amend=(original,body,removed=original.removed)=>({...original,body,removed});
const flags=(version,events=true,archives=true)=>({version,events,archives});
let checks=0;
function yes(before,result,f){P.equal(proof.verify(before,result,f),true);checks++;}
function no(before,result,f){P.equal(proof.verify(before,result,f),false);checks++;}
const v1=bundle([p,a,b,x],[p,a,y]), f1=flags(1), r1=core.edit(v1,f1);
yes(v1,r1,f1);
no(v1,amend(r1,r1.body.replace('9007199254740993','9007199254740992')),f1);
no(v1,amend(r1,r1.body.replace('9007199254740999','9007199254741000')),f1);
no(v1,amend(r1,r1.body.replace(a+','+b,b+','+a)),f1);
no(v1,amend(r1,r1.body.replace(y+']',']')),f1);
no(v1,amend(r1,r1.body.replace(y+']',a+']')),f1);
no(v1,r1,flags(1,true,false));
no(v1,amend(r1,r1.body,1),f1);
no(v1,amend(r1,r1.body.replace('"untouched"', '"u\\u006etouched":1,"untouched"')),f1);
const far='{"events":['+p+','+a+' ,   '+b+'],"archives":[]}';
const farFlags=flags(1,true,false),farResult=core.edit(far,farFlags);
yes(far,farResult,farFlags);
no(far,amend(farResult,farResult.body.replace('} ,   {','},{')),farFlags);
const varied=' \t{"events":[ '+p+' ,\r\n '+a+'  ,  '+p+' ,\t '+b+' , '+p+' \n],"archives":[]} \n';
const variedResult=core.edit(varied,farFlags);yes(varied,variedResult,farFlags);
no(varied,amend(variedResult,variedResult.body.replace('}  ,  {','}, {')),farFlags);
const all=bundle([p],[p,a]),partial=amend(r1,bundle([],[a]),2);no(all,partial,f1);
const ctl='{"kind":"stream-control","last":"keep"}\r\n', decorated=line('events',p,'\n',',"cursor":"keep"');
const v2=ctl+line('events',p,'\r\n')+line('events',x,'\n')+line('events',a)+decorated+line('archives',p)+line('archives',b,'\r\n');
const f2=flags(2),r2=core.edit(v2,f2);
yes(v2,r2,f2);
no(v2,amend(r2,r2.body.replace(ctl,'')),f2);
no(v2,amend(r2,r2.body.replace(decorated,'')),f2);
no(v2,amend(r2,r2.body.replace('9007199254740993','9007199254740992')),f2);
no(v2,amend(r2,r2.body.replace(/\r\n/g,'\n')),f2);
no(v2.slice(0,-1),r2,f2);
no(v2,amend(r2,r2.body.replace(line('events',x,''),'')),f2);
no(v2,amend(r2,r2.body,0),f2);
no(line('events',p)+decorated,amend(r2,decorated,1),f2);
no(v2+'{"stream":"events","str\\u0065am":"events"}\n',r2,f2);
no(v2,r2,flags(2,false,true));
let randomized=0;
for(let i=0;i<128;i++){
 for(let mask=1;mask<4;mask++){
  const ff1=flags(1,Boolean(mask&1),Boolean(mask&2)),ff2=flags(2,Boolean(mask&1),Boolean(mask&2));
  const e=[a],ar=[b];
  for(let j=0;j<1+i%11;j++)e.push((j+i)%3===0?p:j%2===0?b:x);
  for(let j=0;j<1+i%7;j++)ar.push((j+i)%4===0?p:j%2===0?a:y);
  const s=bundle(e,ar), t=ctl+e.map((r,j)=>line('events',r,j%2?'\r\n':'\n')).join('')+
    decorated+ar.map((r,j)=>line('archives',r,j%2?'\n':'\r\n')).join('');
  for(const [before,f] of [[s,ff1],[t,ff2]]){
   const result=core.edit(before,f);
   if(result.changed){
    P.equal(proof.verify(before,result,f),true);
    P.equal(proof.verify(before,amend(result,result.body,result.removed+1),f),false);
   }else P.equal(proof.verify(before,result,f),false);
   randomized++;
  }
 }
}
console.log(JSON.stringify({scope:'synthetic Node independent before/after proof',assertionGroups:checks,generatedTransactions:randomized,node:process.version}));
