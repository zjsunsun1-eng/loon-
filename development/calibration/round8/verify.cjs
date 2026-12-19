'use strict';
const t=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {run}=require('./workflow.cjs');
const {inventory}=require('../round7/remediation/audit.cjs');
const {selectRules,replay}=require('../loon-diagnostics.cjs');
const src=process.argv[2], pins=inventory(src);
const cases=require('./fixtures.json');
const out=run(cases,pins);
t('historical envelope does not pretend V2 version or external rule was verified',()=>{
 a.equal(out[0].conclusion,'insufficient');a.equal(out[0].structural.targetAfter,true);
 a.equal(out[0].coverage.state,'partial');
});
t('offline V3 summary shows output evidence but not script or phone confirmation',()=>{
 a.equal(out[1].structural.targetAfter,false);
 a.equal(out[1].rows.find(x=>x.ref==='weibo-v3:11').logged,true);
 a.notEqual(out[1].conclusion,'script-recorded');
 a.ok(!JSON.stringify(out[1]).includes('真机'));
});
t('pinned synthetic conflict vs mismatched exchange remains distinct',()=>{
 a.equal(out[2].conclusion,'body-conflict-supported');
 a.equal(out[5].conclusion,'potential-competition');
});
t('unknown and omitted configuration cannot become negative matches',()=>{
 a.equal(out[3].conclusion,'insufficient');a.equal(out[3].coverage.state,'partial');
 a.equal(out[4].conclusion,'insufficient');a.equal(out[4].coverage.state,'missing');
});
t('bad log and unsafe raw fields do not leak or stop other exchanges',()=>{
 a.equal(out[6].conclusion,'redaction-required');a.equal(out[7].conclusion,'redaction-required');
 a.doesNotMatch(JSON.stringify(out),/fixture-only-value/);
 const v=run([{...cases[0],request:{...cases[0].request,url:'https://api.weibo.cn/2/statuses/container_detail?token=fixture-only'}},cases[2]],pins);
 a.equal(v[0].conclusion,'redaction-required');a.equal(v[1].conclusion,'body-conflict-supported');
});
t('minimal pinned V3 replay: protect both functions and original big integer tokens',()=>{
 const rules=selectRules(fs.readFileSync(path.join(src,'weibo-v3.plugin'),'utf8'),l=>l.includes('{detail_ad}'));
 a.equal(rules.length,1);
 const hot={...rules[0],switches:[['hot',true]],jq:'.pageHeader.data.items |= map(select(.itemid != "top_searching"))'};
 const ad1={category:'card',data:{is_ad_card:1,is_detail:true,promotion:{},card_type:222,feedback_button:{}}};
 const ad2={category:'wboxcard',data:{is_ad_card:1,is_detail:true,promotion:{},card_type:236,wboxParam:{cardData:{ad_video:{}}}}};
 const ordinary={category:'card',data:{is_ad_card:0,card_type:222,feedback_button:{}}};
 const trend={itemid:'top_searching',data:{}};
 const entry={...cases[0].request, body:'{"pageHeader":{"data":{"items":'+
  JSON.stringify([trend,ad1,ordinary,ad2])+',"cursor":"p2"}},"body":"keep","share":{"ok":true},"comments":[1],"ids":[9223372036854775806,9223372036854775807],"nav":"app://keep"}'};
 const go=(rs,g,e=entry)=>replay(e,rs,g);
 const active={detail_ad:true,hot:true};
 const after=go([hot,...rules],active).body, reverse=go([...rules,hot],active).body;
 a.equal(after,reverse);
 a.equal(go([hot,...rules],active,{...entry,body:after}).body,after);
 const expected={pageHeader:{data:{items:[ordinary],cursor:'p2'}},body:'keep',share:{ok:true},comments:[1],nav:'app://keep'};
 const {ids,...actual}=JSON.parse(after);a.deepEqual(actual,expected);
 a.match(after,/"ids":\[9223372036854775806,9223372036854775807\]/);
 a.deepEqual(JSON.parse(go([hot,...rules],{detail_ad:false,hot:true}).body).pageHeader.data.items,[ad1,ordinary,ad2]);
 a.deepEqual(JSON.parse(go([hot,...rules],{detail_ad:true,hot:false}).body).pageHeader.data.items,[trend,ordinary]);
 a.equal(go([hot,...rules],{detail_ad:false,hot:false}).body,entry.body);
 a.equal(go(rules,active,{...entry,url:entry.url.replace('container_detail','container_detail_v2')}).body,entry.body);
});
