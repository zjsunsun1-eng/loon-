'use strict';
const a=require('node:assert/strict'),test=require('node:test'),{resolve}=require('node:path');
const {inventory,parse,diagnose,match}=require(resolve(process.argv[2]));
const f=require('./fixtures.json'), inv=inventory(process.argv[3]);
const lab=id=>diagnose(f.find(x=>x.id===id),inv);
const row=(o,id)=>o.rows.find(x=>x.ref===id);
test('actual sections: Argument, Rewrite, modern response Script, legacy request Script and MITM',()=>{
 a.equal(inv['weibo-v3'].switches.detail_ad,true);
 a.equal(inv['weibo-v2'].rules.find(x=>x.ln===11).kind,'response-script-body');
 a.equal(inv['weibo-v3'].rules.find(x=>x.ln===11).kind,'response-rewrite-body');
 a.equal(inv.hupu.rules.find(x=>x.ln===123).kind,'request-script-header');
 a.equal(inv.zhibo8.switches.fangroup,true);a.ok(inv.zhibo8.hosts.includes('dingshi2.qiumibao.com'));
});
test('same response actual body log with explicit empty script log supports competition',()=>{
 const o=lab('weibo-versions');
 a.equal(o.conclusion,'body-conflict-supported');
 a.equal(row(o,'weibo-v3:11').logged,true);a.equal(row(o,'weibo-v2:11').logged,false);
 a.equal(o.structural.targetAfter,true);
});
test('other exchange logs are not adopted; static overlap alone is potential',()=>{
 const o=lab('wrong-exchange');a.equal(o.conclusion,'potential-competition');
 a.equal(row(o,'weibo-v3:11').logged,null);a.equal(o.structural,null);
});
test('unknown version cannot become a proven conflict',()=>{
 const o=lab('unknown-version');a.equal(row(o,'weibo-v2:11').state,'unknown');a.notEqual(o.conclusion,'body-conflict-supported');
});
test('disabled switch and unrelated URL do not become eligible from defaults',()=>{
 a.equal(row(lab('disabled-script'),'weibo-v2:11'),undefined);
 a.equal(lab('near-path').conclusion,'no-static-candidate');
});
test('decryption and cache gates precede claimed execution',()=>{
 a.equal(lab('capture-not-decrypted').conclusion,'not-decrypted');
 a.equal(lab('304-not-body').conclusion,'no-fresh-body');
});
test('sports pins separate exact live-text and wet-forum requests',()=>{
 const x=lab('sports-fangroup');a.equal(x.conclusion,'empty-delta-only');a.equal(row(x,'zhibo8:107').state,'potential');
 a.equal(row(lab('sports-177'),'hupu:112'),undefined);
 const y=lab('sports-1770');a.equal(row(y,'hupu:112').state,'potential');a.equal(y.conclusion,'ambiguous-body');
});
test('legacy navigation log is not mistaken for response script or removal',()=>{
 const o=lab('sports-legacy-nav');a.equal(row(o,'hupu:123').kind,'request-script-header');
 a.ok(o.risks.includes('preserve-request-navigation-and-headers'));a.notEqual(o.conclusion,'script-recorded');
});
test('script execution log without paired output only proves recording, contradictory logs stay unknown',()=>{
 const o=lab('script-log-no-actual-ui');a.equal(o.conclusion,'script-recorded');a.equal(o.next,'obtain-paired-original-and-rewritten-structure');
 a.equal(lab('inconsistent-same-log').conclusion,'inconsistent-logs');
});
test('unknown feature syntax reported; one isolated header rule and legacy reject explicitly classified',()=>{
 const s=['[Rewrite]','response if \u0024{url} ~= /^https:\\/\\/example\\.invalid$/ then response.header.set("X","s")','response if (\u0024{url} ~= /x/ || \u0024{k} == true) then response.json.jq(".")','^https:\\/\\/example\\.invalid\\/a url reject-200','[MITM]','hostname = *.example.invalid'].join('\n');
 const q=parse(s);a.deepEqual(q.rules.map(r=>r.kind),['response-rewrite-header','unknown','terminal']);
 a.equal(match(q.rules[1],{}, {enabled:true}, {blob:'pin'}),'unknown');a.equal(q.hosts.length,0);
 const v={...inv['weibo-v3'],rules:[{...inv['weibo-v3'].rules[0],kind:'response-rewrite-header'}]};
 const o=diagnose(f[0],{...inv,'weibo-v3':v});
 a.notEqual(o.conclusion,'body-conflict-supported');
});
test('competing response scripts surfaced as order risk, not selected by guessed priority',()=>{
 const c=f[0],opts=c.profiles['weibo-v2'];
 const o=diagnose({...c,profiles:{...c.profiles,shadow:opts},logs:null}, {...inv,shadow:inv['weibo-v2']});
 a.ok(o.risks.includes('multiple-eligible-response-scripts-check-effective-order'));
 a.equal(o.conclusion,'potential-competition');
});
test('actual LiveBar news script and unrelated Hupu do not share runtime evidence',()=>{
 const o=lab('sports-news');a.equal(o.conclusion,'script-recorded');a.equal(row(o,'zhibo8:214').kind,'response-script-body');
 a.equal(o.structural.targetAfter,false);a.ok(o.risks.includes('verify-raw-numeric-tokens-and-navigation'));
});
