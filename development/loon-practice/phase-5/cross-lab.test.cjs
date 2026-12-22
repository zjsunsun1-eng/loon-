'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const L=require('./cross-lab.cjs');
const h=L.loadSource('hupu.plugin','824a86e493e453609bddcc0d5607daf89541988c23d3044651faff53435d7cc3');
const z=L.loadSource('zhibo8.plugin','f7eff93d9e43fde60f061d8c2b04d7c9ddaef236fb65e525b314e6138b8cfa50');
const nj=new vm.Script(L.loadSource('hupu_nav_request.js','f1a490cc80d87a87a5825bec2a334f49d5f1c7169e1489c85442d8f9ad75f645'));
const compact=new vm.Script(L.loadSource('zhibo8_compact.js','cd63f824eb995dff66740aa9a864ef85c4106734d6c1bdae8b4d8b56d03ffefb'));
const base='https://games.mobileapi.hupu.com/1/8.0/bpldeviceapi/device/v1/nav/detail?';
const aa=['topNavVersion=123','x=x%20y&topNavVersion=123&tag=a','topNavVersion=000','topNavVersion=0','user=x'];
for(const x of aa)test('Hupu stable unambiguous '+x,()=>assert.equal(L.navCandidate(base+x),L.vmReq(nj,base+x)));
for(const x of ['topNavVersion=123abc','topNavVersion=12%20','topNavVersion=9&topNavVersion=14','topNavVersion=2&%74opNavVersion=3','topNavVersion=123#frag']){
  test('Hupu fail-open '+x,()=>assert.equal(L.navCandidate(base+x),base+x));
}
test('historic string-prefix fault reproduced',()=>assert.equal(L.vmReq(nj,base+'topNavVersion=123abc'),base+'topNavVersion=0abc'));
test('historic duplicates only first rewritten',()=>assert.equal(L.vmReq(nj,base+'topNavVersion=9&topNavVersion=14'),base+'topNavVersion=0&topNavVersion=14'));
test('Hupu scopes by host',()=>{const a='https://example.test/nav/detail?topNavVersion=9';assert.equal(L.navCandidate(a),a)});
test('Hupu full object misses unchanged',()=>{const jq=L.jqFor(h,'home_ai_workshop','hotList');const x={result:{ad_page_id:'different.page',data:[{type:'aigameforge'}]}};assert.deepEqual(JSON.parse(L.jq(jq,JSON.stringify(x))),x);});
const game='https://m.zhibo8.com/appurl/?type=ai_workshop_game';
const row=(live_id,text_url)=>({live_id,text_url});
const normal=row(2,'https://example.test/b');
const target=row(1,game);
for(const [name,rows,want,old] of [
 ['head',[target,normal],[normal],[normal]],
 ['tail',[normal,target],[normal],[normal]],
 ['wrong field order',[{text_url:game,live_id:1},normal],[normal],[{text_url:game,live_id:1},normal]],
 ['adjacent',[target,row(3,game),normal],[normal],[row(3,game),normal]],
 ['nested query false positive',[row(1,'https://m.zhibo8.com/appurl/?other=type=ai_workshop_game'),normal],[row(1,'https://m.zhibo8.com/appurl/?other=type=ai_workshop_game'),normal],[normal]],
 ['gameplay suffix',[row(1,game+'play'),normal],[row(1,game+'play'),normal],[row(1,game+'play'),normal]],
]){
  test('Live structural and frozen '+name,()=>{const s=JSON.stringify(rows);
    assert.deepEqual(JSON.parse(L.liveCandidate(s,{livepromo:true},'live_page')),want);
    assert.deepEqual(JSON.parse(L.oldLive(z,s)),old);});
}
const raw=JSON.stringify([target,normal]);
for(const [name,s,opts,path] of [
 ['other path',raw,{livepromo:true},'lit_page'],['off',raw,{livepromo:false},'live_page'],['non boolean switch',raw,{livepromo:'true'},'live_page'],
 ['malformed','[{broken]',{livepromo:true},'live_page'],['wrong root',JSON.stringify({items:[target]}),{livepromo:true},'live_page'],
 ['duplicate type',JSON.stringify([row(9,game+'&type=other')]),{livepromo:true},'live_page'],
 ['encoded name',JSON.stringify([row(9,'https://m.zhibo8.com/appurl/?%74ype=ai_workshop_game')]),{livepromo:true},'live_page'],
 ['external host',JSON.stringify([row(9,'https://example.test/appurl/?type=ai_workshop_game')]),{livepromo:true},'live_page'],
 ['missing id',JSON.stringify([{text_url:game}]),{livepromo:true},'live_page'],
 ['reserved bytes too many',JSON.stringify([row(1,game),'a'.repeat(3*1024*1024)]),{livepromo:true},'live_page'],
]){
  test('Live no-op exact '+name,()=>assert.equal(L.liveCandidate(s,opts,path),s));
}
test('Live response Script preserves article and thumbnail, writes layout only',()=>{let good={model:'news',show_type:1,bigimg:'big',thumbnail:'small',img_ratio:'x',title:'keep'};let control={...good,model:'other'};let a=JSON.parse(L.vmBody(compact,JSON.stringify([good,control])));assert.deepEqual(a,[{model:'news',thumbnail:'small',title:'keep'},control]);});
test('Live fan-group exact jq does not remove an ordinary -9 row',()=>{let f=L.jqFor(z,'fangroup','dingshi2');let o={live_pid:-9,user_chn:'直播',text_url:'https://m.zhibo8.com/appurl/?type=normal'};let x=JSON.stringify([o]);assert.deepEqual(JSON.parse(L.jq(f,x)),[o]);});
test('Composition preserves order and restores failed stage only',()=>{const before='{"a":[1,2],"k":2}';const rules=['.a|=reverse','error("intentional")','.k=3'];const old=L.translate(true,L.jq,rules,before),next=L.translate(false,L.jq,rules,before);assert.deepEqual(JSON.parse(old),{a:[2,1],k:3});assert.deepEqual(JSON.parse(next),JSON.parse(old));});
test('Composition with all off exact passthrough',()=>{const raw=' { "a": true } ';assert.equal(L.translate(false,L.jq,[],raw),raw)});
test('Live positive preserves large decimal and escaped syntax verbatim for survivors',()=>{
  const control=String.raw`{"live_id":9007199254740993123,"text_url":"https://example.test/?x=foo","nested":["]","a\\\"b",{"x":[1,2]}]}`;
  const leaf=JSON.stringify(target);
  const x='  [ '+leaf+',  '+control+'  ] \n';
  assert.equal(L.liveCandidate(x,{livepromo:true},'live_page'),'  [  '+control+'  ] \n');
});
test('Loon route source gate also applies to compact operators',()=>{
  const fake='response if ${fangroup}==true && ROUTE-ELSE then response.json.jq(".")';
  assert.throws(()=>L.jqFor(fake,'fangroup','dingshi2'));
  assert.throws(()=>L.jqFor(z+'\n'+z,'fangroup','dingshi2'));
});
