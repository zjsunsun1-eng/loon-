'use strict';
const A=require('node:assert/strict');
const M=require(process.argv.at(-1));
const C=M.Correlation??M;
function harness(opt={}){
 let t=4050,wire=opt.initial??null,deny=false,throwRead=false,throwWrite=false,ws=0;
 const store={read(){if(throwRead)throw Error('read-test');return wire},write(s){ws++;if(throwWrite)throw Error('write-test');if(deny)return false;wire=s;return true}};
 function open(initialize=true, extras={}){return C.create({store,now:()=>t,ttlMs:71,capacity:4,initialize,...extras})}
 return {store,open,go:n=>t=n,raw:()=>wire,alter:v=>wire=v,fail:v=>deny=v,readErr:v=>throwRead=v,writeErr:v=>throwWrite=v,writes:()=>ws};
}
function yes(r){A.equal(r.ok,true)}
function no(r){A.equal(r.ok,false);A.equal(typeof r.reason,'string');A.equal(Object.hasOwn(r,'value'),false)}
function found(r,v){yes(r);A.equal(r.found,true);A.equal(r.value,v)}
function missed(r){yes(r);A.equal(r.found,false);A.equal(Object.hasOwn(r,'value'),false)}
let count=0;let failures=[];
function test(name,fn){count++;try{fn()}catch(e){failures.push({name,message:e.message})}}
test('reverse-order consumption and synthetic numeric boundaries',()=>{const h=harness(),c=h.open();yes(c.put('fixture-a','R-01',5,0));yes(c.put('fixture-a','R-02',5,100));found(c.take('fixture-a','R-02',5),100);found(c.take('fixture-a','R-01',5),0)});
test('scope and generation are independent dimensions',()=>{const h=harness(),c=h.open();yes(c.put('east','shared-x',7,9));yes(c.put('north','shared-x',7,81));yes(c.put('east','shared-x',8,44));found(c.take('north','shared-x',7),81);found(c.take('east','shared-x',8),44);found(c.take('east','shared-x',7),9)});
test('separator-like strings and distinct tuples do not collide',()=>{const h=harness(),c=h.open();yes(c.put('grid_a','b',0,11));yes(c.put('grid','a_b',0,25));found(c.take('grid','a_b',0),25);found(c.take('grid_a','b',0),11)});
test('wrong dimensions do not consume actual match',()=>{const h=harness(),c=h.open();yes(c.put('archive','ink',30,66));missed(c.take('archive','ink',31));missed(c.take('backup','ink',30));missed(c.take('archive','Ink',30));found(c.take('archive','ink',30),66)});
test('pending duplicate cannot overwrite an explicit zero',()=>{const h=harness(),c=h.open();yes(c.put('base-a','track',4,0));no(c.put('base-a','track',4,91));found(c.take('base-a','track',4),0)});
test('duplicate does not extend TTL',()=>{const h=harness(),c=h.open();yes(c.put('edge','cutoff',6,72));h.go(4120);no(c.put('edge','cutoff',6,18));h.go(4121);missed(c.take('edge','cutoff',6))});
test('TTL is precise and consumed tombstone follows original lease',()=>{const h=harness(),c=h.open();yes(c.put('edge','before',12,2));h.go(4120);found(c.take('edge','before',12),2);no(c.put('edge','before',12,3));h.go(4121);yes(c.sweep());yes(c.put('edge','before',12,4));found(c.take('edge','before',12),4)});
test('unconsumed marker expires on exact cutoff',()=>{const h=harness(),c=h.open();yes(c.put('edge','expire',1,46));h.go(4121);missed(c.take('edge','expire',1));yes(c.sweep());yes(c.put('edge','expire',1,89));found(c.take('edge','expire',1),89)});
test('capacity includes consumed tombstones and never evicts',()=>{const h=harness(),c=h.open(true,{capacity:2});yes(c.put('L','first',3,10));yes(c.put('L','second',3,20));found(c.take('L','first',3),10);no(c.put('L','third',3,30));found(c.take('L','second',3),20);h.go(4121);yes(c.sweep());yes(c.put('L','third',3,30));found(c.take('L','third',3),30)});
test('staggered expiry does not drain unrelated later mark',()=>{const h=harness(),c=h.open();yes(c.put('layer','prior',6,36));h.go(4090);yes(c.put('layer','later',6,39));h.go(4121);yes(c.sweep());missed(c.take('layer','prior',6));found(c.take('layer','later',6),39)});
test('one-use persists through reopen',()=>{const h=harness(),c=h.open();yes(c.put('restart','reuse',18,63));found(c.take('restart','reuse',18),63);const d=h.open(false);missed(d.take('restart','reuse',18));no(d.put('restart','reuse',18,22))});
test('pending record survives reopen without resetting generation',()=>{const h=harness(),c=h.open();yes(c.put('restart','opaque',33,73));const d=h.open(false);missed(d.take('restart','opaque',32));found(d.take('restart','opaque',33),73)});
test('clock rollback no lease edits or business value',()=>{const h=harness(),c=h.open();h.go(4078);yes(c.put('time','opaque',4,15));const old=h.raw();h.go(4051);no(c.take('time','opaque',4));no(c.sweep());no(c.put('time','new',8,39));A.equal(h.raw(),old);h.go(4078);found(c.take('time','opaque',4),15)});
test('restart preserves persisted high-water rollback hold',()=>{const h=harness(),c=h.open();h.go(4100);yes(c.put('clock','persist',4,71));const old=h.raw();h.go(4099);const d=h.open(false);no(d.take('clock','persist',4));A.equal(h.raw(),old);h.go(4100);found(d.take('clock','persist',4),71)});
test('failed take write returns no value and allows one later take',()=>{const h=harness(),c=h.open();yes(c.put('commit','record',1,65));h.fail(true);const old=h.raw();no(c.take('commit','record',1));A.equal(h.raw(),old);h.fail(false);found(c.take('commit','record',1),65);missed(c.take('commit','record',1))});
test('failed put cannot fabricate pending record',()=>{const h=harness(),c=h.open();h.fail(true);const old=h.raw();no(c.put('commit','abort',1,65));A.equal(h.raw(),old);h.fail(false);missed(c.take('commit','abort',1));yes(c.put('commit','abort',1,27));found(c.take('commit','abort',1),27)});
test('throwing storage callbacks never expose value',()=>{const h=harness(),c=h.open();yes(c.put('commit','throw',1,42));h.readErr(true);no(c.take('commit','throw',1));h.readErr(false);h.writeErr(true);no(c.take('commit','throw',1));h.writeErr(false);found(c.take('commit','throw',1),42)});
test('missing storage without initialize denied',()=>{const h=harness(),c=h.open(false);no(c.put('uninit','audit',0,9));A.equal(h.raw(),null)});
test('malformed storage never runs write or overwrites evidence',()=>{for(const x of ['{','[]','{"revision":999999}', 'true','{"__proto__":{"black":"ink"}}']){const h=harness({initial:x});const c=h.open(false);no(c.put('malformed','record',7,70));no(c.take('malformed','record',7));no(c.sweep());A.equal(h.raw(),x);A.equal(h.writes(),0)}});
test('existing valid source not reset by init on repeated creation',()=>{const h=harness(),c=h.open();yes(c.put('init','already',7,30));const d=h.open(true);found(d.take('init','already',7),30)});
test('malformed args preserve unrelated live state',()=>{const h=harness(),c=h.open();yes(c.put('good','pending',41,14));const s=h.raw();for(const a of [['','hi',1,2],['bad.scope','hi',1,2],['x','a'.repeat(65),1,2],['x','good',-1,2],['x','good','2',2],['x','good',2,-1],['x','good',2,101],['x','good',2,'5'],['x','good',2,1.5],['x','good',Number.MAX_SAFE_INTEGER+1,6]]) no(c.put(...a));A.equal(h.raw(),s);found(c.take('good','pending',41),14)});
test('exact maximum accepted identity width and generation',()=>{const h=harness(),c=h.open();const a='Z'.repeat(64),b='_9'.repeat(32),g=Number.MAX_SAFE_INTEGER;yes(c.put(a,b,g,17));found(c.take(a,b,g),17)});
test('bad clock values fail closed without modifying valid state',()=>{const h=harness(),c=h.open();yes(c.put('valid','clock',4,15));const old=h.raw();for(const k of [NaN,Infinity,-1,4059.5,'4059']){h.go(k);no(c.take('valid','clock',4));A.equal(h.raw(),old)}h.go(4059);found(c.take('valid','clock',4),15)});
console.log(JSON.stringify({node:process.version,suite:'phase20-correlation-independent',count,passed:count-failures.length,failures}));
if(failures.length)process.exitCode=1;
