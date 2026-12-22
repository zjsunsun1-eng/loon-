'use strict';
// Reads declared configuration only; never evaluates a supplied Rewrite action or Script.
const fs=require('node:fs'), path=require('node:path'), a=require('node:assert/strict');
const {parseConfig}=require('../../phase-14/parser.cjs'), {analyze}=require('../../phase-14/model.cjs');
const raw=fs.readFileSync(path.join(__dirname,'live-display.plugin'),'utf8');
const baseline=fs.readFileSync(process.argv[2]??path.resolve(__dirname,'../../../../zhibo8.plugin'),'utf8');
const filter=baseline.split('\n').filter(x=>x.startsWith('response if')&&x.includes('dingshi2')&&
 (x.includes('$'+'{fangroup}')||x.includes('$'+'{livepromo}')));
a.equal(filter.length,2);
const pack=(id,text)=>({...parseConfig(text,{name:id}),id});
const own=pack('candidate',raw), frozen=pack('old','[Argument]\nfangroup=switch,true\nlivepromo=switch,true\n[Rewrite]\n'+filter.join('\n'));
a.equal(own.rows.length,1);a.equal(own.rows[0].role,'script');a.equal(frozen.rows.length,3);
a.ok(!/^\[(MitM|General|Rule|Rewrite)\]/mi.test(raw));
const solo=analyze([own]),mixed=analyze([own,frozen]);
a.equal(solo.findings.length,0);
a.ok(mixed.findings.some(x=>x.code==='body-writer-suppresses-script'));
const project=x=>({declaredRows:x.declaredRows,unknownLines:x.counts.unknownLines,findings:x.findings.map(y=>[y.code,y.severity,y.urlEvidence])});
console.log(JSON.stringify({scope:'static P14 declaration model; no actual Loon runtime, user configuration or detection of all conflicts',
  note:'Complex guards remain opaque. Preserve original subscription; never activate this alongside old same-route writers.',
  isolated:project(solo),stacked:project(mixed)},null,2));
