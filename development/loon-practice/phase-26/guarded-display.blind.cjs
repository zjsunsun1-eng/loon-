'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const m=require(resolve(process.argv[2]));
const G=m.GuardedDisplay??m;
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const promo='{"kind":"promo","flags":{"tag":"demo-ad","protected":false},"policy":{"locked":false}}';
const regular='{"id":9223372036854775807,"scale":-0,"sci":1e+30,"huge":1e400,"title":"正常😀","extra":{"opaque":null,"z":[1,2]}}';
const C={
 enabled:true,target:['layout',1,'items'],
 evidence:[{path:['kind'],value:'promo'},{path:['flags','tag'],value:'demo-ad'}],
 protect:[['flags','protected'],['policy','locked']],
};
const open=' \n { "opaque" : 9.0000e+9, "layout" : [{"items":['+promo+']},{"items" : [';
const close='], "outside":"\\u263A", "tail":{"items":['+promo+']}}],"end":null }\n ';
const whole=(...a)=>open+a.join(' , \n ')+close;
function no(t,c,reason){const r=G.edit(t,c);assert.equal(r.changed,false);assert.equal(r.body,t);assert.equal(r.removed,0);if(reason){assert.equal(r.ok,true);assert.equal(r.reason,reason);}return r;}
function bad(t,c){const r=no(t,c);assert.equal(r.ok,false);return r;}
function changed(t,c,n){
 const r=G.edit(t,c);assert.equal(r.ok,true,r.reason);assert.equal(r.changed,true,r.reason);assert.equal(r.removed,n);assert.equal(r.reason,'explicit-promo');
 return r.body;
}
test('exact targeted nested array, raw numeric lexemes and unknown layout preserved across removals',()=>{
 const escaped='{"kind":"pr\\u006fmo","flags":{"tag":"demo-\\u0061d","protected":false},"policy":{"locked":false}}';
 const second='{"id":9007199254740999,"body":"\\u263A","tok":3.5000,"order":["b","a"]}';
 const input=whole(promo,regular,escaped,second,promo);
 const output=changed(input,C,3);
 assert(output.startsWith(open));assert(output.endsWith(close));
 const inside=output.slice(open.length,-close.length);
 assert(inside.includes(regular));assert(inside.includes(second));
 assert.equal(inside.includes('"demo-ad"'),false);
 assert.deepEqual(JSON.parse('['+inside+']'),[JSON.parse(regular),JSON.parse(second)]);
 assert(inside.indexOf(regular)<inside.indexOf(second));
 no(output,C,'unmodified');
});
test('both positive evidence and every explicit boolean false protection required',()=>{
 const look=[
  '{"kind":"promo","flags":{"tag":"demo-ad","protected":true},"policy":{"locked":false}}',
  '{"kind":"promo","flags":{"tag":"demo-ad","protected":false},"policy":{"locked":0}}',
  '{"kind":"promo","flags":{"tag":"demo-ad","protected":false},"policy":{"locked":"false"}}',
  '{"kind":"promo","flags":{"tag":"demo-ad","protected":false},"policy":{"locked":null}}',
  '{"kind":"promo","flags":{"tag":"demo-ad"},"policy":{"locked":false}}',
  '{"kind":"promo","flags":{"tag":true,"protected":false},"policy":{"locked":false}}',
  '{"kind":"promo","flags":{"tag":"demo-ad","protected":false},"policy":[{"locked":false}]}',
  '{"kind":"Promo","flags":{"tag":"demo-ad","protected":false},"policy":{"locked":false}}',
  'null','[true]',
 ];
 const input=whole(...look,promo);
 const output=changed(input,C,1);
 for(const s of look)assert(output.includes(s),s);
 assert.deepEqual(JSON.parse(output).layout[1].items,look.map(x=>JSON.parse(x)));
});
test('entire-body malformed/duplicate/reserved keys force non-commit even after selected records',()=>{
 const base=whole(regular,promo);
 const insert=x=>base.replace('"end":null','"end":'+x);
 for(const badInput of [
  base.slice(0,-4),base+'true',insert('{"late":0,"late":1}'),
  insert('{"nested":{"foo":0,"f\\u006fo":1}}'),insert('{"nested":{"__pr\\u006fto__":1}}'),insert('{"nested":{"constructor":1}}'),insert('{"nested":{"prototype":1}}'),
  insert('{"str":"'+String.fromCharCode(0xd800)+'"}'),
  base.replace(promo,'{"kind":"promo","kind":"promo","flags":{"tag":"demo-ad","protected":false},"policy":{"locked":false}}'),
 ])bad(badInput,C);
});
test('off, unresolved and typed target, zero matches and all removals preserve exact original',()=>{
 const inexact=whole(regular,promo);
 no(inexact,{...C,target:['layout','1','items']},'shape');
 no(whole(promo),C,'all-removal');
 no(whole(promo,promo),C,'all-removal');
 no(whole(regular),C,'unmodified');
 no(' {inválido trailing !!',{...C,enabled:false},'off');
 const root=' \n ['+regular+','+promo+'] \n ';
 const output=changed(root,{...C,target:[]},1);
 assert(output.startsWith(' \n ['));assert(output.endsWith('] \n '));assert(output.includes(regular));
});
test('unique evidence/protection paths and contract bounds safeguard against unconditional or coerced matches',()=>{
 const src=whole(regular,promo);
 for(const c of [
  {...C,evidence:[C.evidence[0]]},
  {...C,evidence:[C.evidence[0],C.evidence[0]]},
  {...C,evidence:[C.evidence[0],{path:['flags','tag'],value:3}]},
  {...C,evidence:[C.evidence[0],{path:[],value:'demo-ad'}]},
  {...C,protect:[]},
  {...C,target:['layout',1.0+0.1,'items']},
  {...C,target:['layout',-1,'items']},
  {...C,target:['layout','constructor']},
  {...C,enabled:'true'},
  {...C,limits:{maxBytes:524289}},
 ])bad(src,c);
});
test('UTF-8 byte budget measured exactly, separate array/depth/node fail-open',()=>{
 const input=whole(regular,promo);
 const len=Buffer.byteLength(input);
 assert(len>input.length);
 changed(input,{...C,limits:{maxBytes:len}},1);
 for(const limits of [{maxBytes:len-1},{maxBytes:input.length},{maxArray:1},{maxDepth:0},{maxNodes:1}])bad(input,{...C,limits});
});
test('independent selectors compose on protected nonempty array; idempotence preserves changed text',()=>{
 const hint='{"kind":"hint","flags":{"tag":"demo-hint","protected":false},"policy":{"locked":false}}';
 const H={...C,evidence:[{path:['kind'],value:'hint'},{path:['flags','tag'],value:'demo-hint'}]};
 const original=whole(hint,regular,promo,regular,hint);
 const a=changed(changed(original,C,1),H,2);
 const b=changed(changed(original,H,2),C,1);
 assert.deepEqual(JSON.parse(a),JSON.parse(b));
 assert(a.startsWith(open)&&a.endsWith(close));assert(b.startsWith(open)&&b.endsWith(close));
 assert.equal((a.match(/9223372036854775807/g)||[]).length,2);
 no(a,C,'unmodified');no(a,H,'unmodified');
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
