'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const api=mod.LoonRuleParser??mod;
const REPORT=[];
const v=x=>'$'+'{'+x+'}';
const url=v('url'), method=v('request.method'), status=v('response.status'), flag=v('feature');
const exact=String.raw`/^https:\/\/demo\.test\/lab\/a$/`;
const pathCapture=String.raw`/^https:\/\/demo\.test\/lab\/(ab|cd)(?:\/([a-z]+))?$/`;
const rw='rewrite-v2',scr='script-v2';
const wr=(line,types)=>api.parse(line,{dialect:rw,...types&&{types}});
const sc=(line,types)=>api.parse(line,{dialect:scr,...types&&{types}});
const parse=(line,dialect)=>api.parse(line,{dialect});
const quote=s=>'"'+s+'"';
const req=(condition,actions)=>'request if '+condition+' then '+actions;
const resp=(condition,actions)=>'response if '+condition+' then '+actions;
const ucond=url+' ~= '+exact;
const set=(h,what)=>'request.header.set('+quote(h)+', '+what+')';
const simple=set('X-Lab','"true"');
const script='script("lab.js")';
const tick=String.fromCharCode(96);
function ast(got,raw){assert.equal(got.ok,true,raw+' rejected '+got.code);assert.equal(got.raw,raw);assert(Object.isFrozen(got));return got.ast;}
function bad(line,dialect,types){const got=api.parse(line,{dialect,...types&&{types}});assert.equal(got.ok,false,line);assert.equal(got.raw,line);assert.equal(typeof got.code,'string');assert(!Object.hasOwn(got,'ast'));}
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
const withFlag={feature:'boolean'};
test('parentheses and AND/OR precedence are parsed, not string-normalized',()=>{
 const A=method+' == "GET"',B=method+' == "POST"',C=flag+' == false';
 const x=req(A+' || '+B+' && '+C,simple), y=req('('+A+' || '+B+') && '+C,simple);
 const a=ast(wr(x,withFlag),x),b=ast(wr(y,withFlag),y);
 assert(a.condition.kind==='or'&&a.condition.right.kind==='and');
 assert(b.condition.kind==='and'&&b.condition.left.kind==='or');
 assert.equal(a.condition.right.right.right.type,'boolean');assert.equal(a.condition.right.right.right.value,false);
});
test('regex delimiters, escaped slash and bracket class contain pipes and slash without creating actions',()=>{
 const regex=String.raw`/^https:\/\/demo\.test\/lab\/[a\/|b]$/i`;
 const line=req(url+' ~= '+regex,set('X-Note','"a then b | c"')+' | request.header.del("X-Other")');
 const a=ast(wr(line),line);
 assert.equal(a.condition.right.kind,'regex');assert.equal(a.condition.right.flags,'i');
 assert(a.condition.right.source.includes('[a\\/|b]'));
 assert.deepEqual(a.actions.map(x=>x.name),['request.header.set','request.header.del']);
 assert.equal(a.actions[0].args[1].value,'a then b | c');
});
test('raw strings do not expand variables; doubled ticks, quoted escapes and header normalization',()=>{
 const raw=tick+'left '+v('unknown')+' '+tick.repeat(2)+'literal'+tick.repeat(2)+' | a then b'+tick;
 const line=req(ucond,set('X-Raw',raw)+' | '+set('X-Mixed','"header='+v("request.header['X-TrAcE']")+' / escaped=\\'+v('unknown')+'"'));
 const a=ast(wr(line),line);
 assert.equal(a.actions[0].args[1].value,'left '+v('unknown')+' '+tick+'literal'+tick+' | a then b');
 const t=a.actions[1].args[1];assert.equal(t.kind,'template');
 const built=t.parts.find(p=>p&&typeof p==='object');assert(built);
 assert(!JSON.stringify(built).includes('X-TrAcE'));
 assert(t.parts.some(p=>typeof p==='string'&&p.includes(v('unknown'))));
});
test('required capture remains under all matching paths; optional index retained as capture',()=>{
 const good=req('('+method+' == "GET" || '+method+' == "POST") && '+url+' ~= '+pathCapture+' as item',set('X-Synthetic','"id='+v('item.2')+'"'));
 const a=ast(wr(good),good);
 assert.equal(a.condition.right.capture,'item');
 assert.equal(a.condition.right.right.groups,2);
 const cap=a.actions[0].args[1].parts.find(p=>p&&typeof p==='object');assert.equal(cap.scope,'capture');
 const lone=req(url+' ~= '+pathCapture+' as item','url.replace("https://demo.test/next/'+v('item.1')+'")');
 ast(wr(lone),lone);
 for(const x of [
  req(url+' ~= '+pathCapture+' as item || '+method+' == "GET"',set('X-Lab','"'+v('item.1')+'"')),
  req(url+' ~= '+pathCapture+' as item',set('X-Lab','"'+v('item.3')+'"')),
  req(url+' ~= '+pathCapture+' as item && '+url+' ~= '+pathCapture+' as item',simple),
  req(method+' == "GET" as item',simple),
  req(method+' == "GET"','url.replace("https://demo.test/next")'),
  req(url+' ~= '+exact+' || '+method+' == "GET"','url.replace("https://demo.test/next")'),
 ])bad(x,rw);
 bad(req(url+' ~= '+pathCapture+' as item',simple),rw,{item:'string'});
});
test('phase and type validation; unknown action/variable/expression retained raw',()=>{
 for(const line of [
  req(status+' == 200',simple),req(method+' == 200',simple),req(flag+' == "false"',simple),
  req(v('unbound')+' == "x"',simple),req(ucond,'request.header.futureMode("X-H")'),
  req(ucond,'response.header.set("X-K","v")'),req(ucond,'request.header.set("X-K","v") |'),
  req(v('request.body')+' == "v"',simple),
 ]) bad(line,rw,withFlag);
 const line=resp(status+' == 200','response.json.replace("data.enabled", false)');
 const a=ast(wr(line),line);assert.equal(a.phase,'response');assert.equal(a.actions[0].args[1].value,false);
});
test('Script guard cannot be bypassed through alternate condition; action/options order stays visible',()=>{
 const A=resp(ucond+' && '+status+' == 200',script+' with tag="Lab | A", timeout=12, requires_body=true');
 const a=ast(sc(A),A);
 assert.equal(a.kind,'script');assert.deepEqual(a.options.map(x=>x.name),['tag','timeout','requires_body']);
 const B=resp('('+ucond+' && '+status+' == 200) || ('+url+' ~= /^https:\\/\\/demo\\.test\\/lab\\/b$/ && '+status+' == 201)',script);
 ast(sc(B),B);
 const C=req(method+' == "GET"',script);ast(sc(C),C);
 for(const x of [resp(ucond+' || '+status+' == 200',script),resp(url+' == "https://demo.test/lab/a"',script),resp(status+' == 200',script),resp(ucond,script+' with timeout=12, timeout=7'),resp(url+' ~= '+pathCapture+' as item',script)])bad(x,scr);
});
test('Legacy and Argument variants remain separate from Modern grammar',()=>{
 const a='enabled = switch,false,tag=Lab';
 const b='level = select,1,2,3,type=number,tag=Level';
 const c='region = select,"CN","US",tag=Region';
 for(const [line,control,type] of [[a,'switch','boolean'],[b,'select','number'],[c,'select','string']]){
  const arg=ast(parse(line,'argument'),line);assert.equal(arg.kind,'argument');assert.equal(arg.control,control);assert.equal(arg.type,type);
 }
 const a2=ast(parse(a,'argument'),a);assert.equal(a2.hasDefault,true);assert.equal(a2.defaultValue,false);
 const regex=exact.slice(1,-1);
 const legacy=regex+' response-body-json-del data.ad';
 assert.equal(ast(parse(legacy,'rewrite-legacy'),legacy).kind,'legacy-rewrite');
 const sclegacy='http-response '+regex+' script-path=local.js,requires-body=true,tag=Lab';
 const ls=ast(parse(sclegacy,'script-legacy'),sclegacy);assert.equal(ls.pattern.flags,'i');
 for(const [line,dialect] of [[legacy,rw],[sclegacy,scr],[a,rw],[b,rw]])bad(line,dialect);
});
test('malformed and excluded regex/captures return original raw; regexes never executed',()=>{
 for(const clue of ['/unterminated','/a/z','/a/ii','/[a/']){
  const line=req(url+' ~= '+clue,simple);bad(line,rw);
 }
 const dangerous=req(url+' ~= /^(a+)+$/',simple);
 const r=wr(dangerous);
 assert.equal(r.raw,dangerous);
 if(r.ok){assert.equal(r.ast.condition.right.source,'^(a+)+$');assert.equal(r.ast.condition.right.kind,'regex');}
 else assert.equal(typeof r.code,'string');
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
