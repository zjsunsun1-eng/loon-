'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const test=require('node:test');
const {solve,replayCards}=require('./diagnose.cjs');
const data=JSON.parse(readFileSync(__dirname+'/cases.json'));
const answers=JSON.parse(readFileSync(__dirname+'/expected.json'));
const plugin=readFileSync(process.argv[2],'utf8');
assert.equal(new Set(data.map(x=>x.id)).size,data.length);
assert.deepEqual(Object.keys(answers).sort(),data.map(x=>x.id).sort());
for(const x of data) test(x.id+' '+x.group,()=>assert.equal(solve(x.group,x.input),answers[x.id]));
const scope={method:'GET',status:200,url:'https://api.weibo.cn/2/statuses/container_detail'};
const known={category:'card',data:{is_ad_card:1,is_detail:true,card_type:222,feedback_button:{},promotion:{}}};
const neighbor={category:'card',data:{...known.data,is_ad_card:0}};
const drift={category:'card',data:{...known.data,card_type:999}};
const almost={category:'card',data:{...known.data,promotion:[]}};
function page(items){
 return '{"pageHeader":{"data":{"items":'+JSON.stringify(items)+',"cursor":"next"}},"article":"keep","comments":[1,2],"opaqueId":9223372036854775807}';
}
function check(items,expected,on=true){
 const r=replayCards(plugin,{...scope,body:page(items)},on);
 const {opaqueId,...rest}=JSON.parse(r.body);
 assert.match(r.body,/"opaqueId"\s*:\s*9223372036854775807(?!\d)/);
 assert.deepEqual(rest,{pageHeader:{data:{items:expected,cursor:'next'}},article:'keep',comments:[1,2]});
 return r;
}
test('D1 confirmed card only; retain near neighbor, paging and exact 64-bit ID',()=>check([known,neighbor],[neighbor]));
test('D2 unknown card type not broadened',()=>check([drift],[drift]));
test('D3 missing expected promotion structure fail-open',()=>check([almost],[almost]));
test('D4 disabled switch preserves original bytes',()=>assert.equal(check([known,neighbor],[known,neighbor],false).body,page([known,neighbor])));
test('D5 mixed known and drift: remove known, preserve unknown',()=>check([known,drift,almost],[drift,almost]));
