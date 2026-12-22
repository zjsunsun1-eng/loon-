'use strict';
const t=require('node:test'),a=require('node:assert/strict'),{inspect}=require('./lint.cjs');
const route={kind:'literal-path',value:'https://fixture.invalid/news'};
const r=(id,role,extra={})=>({id,role,phase:'response',route,...extra});
const codes=(...x)=>inspect(...x).findings.map(k=>k.reason);
t('single exact route detects rewrite/script, order and competing script',()=>{
 a.deepEqual(codes([r('a','body'),r('b','script'),r('c','body'),r('d','script')]),['body-rewrite-can-suppress-script','body-actions-order-sensitive','body-rewrite-can-suppress-script','body-rewrite-can-suppress-script','first-complete-script','body-rewrite-can-suppress-script']);
});
t('request terminal can affect later response, different paths do not',()=>{
 a.deepEqual(codes([r('a','terminal',{phase:'request'}),r('b','script'),r('c','body',{route:{...route,value:'https://fixture.invalid/other'}})]),['request-terminal-short-circuit']);
});
t('opaque regex unknown never evaluated or echoed; headers not body writer',()=>{
 a.deepEqual(codes([r('a','body'),r('b','header'),r('c','script',{route:{kind:'opaque',value:'[bad'}})]),['route-overlap-unknown']);
});
t('known mutually exclusive switches, and caller-provided mute',()=>{
 a.deepEqual(codes([r('a','body',{flags:{enabled:true}}),r('b','script',{flags:{enabled:false}})]),[]);
 a.deepEqual(codes([r('a','body',{flags:{enabled:true}}),r('b','script')],{activeFlags:{enabled:false}}),[]);
});
t('capability floors are documented minimums, unknowns not admitted',()=>{
 const rules=[r('a','script',{features:['argument-basic','rewrite-v2','script-v2','script-gzip','future-api']})];
 a.deepEqual(codes(rules,{build:978}),['below-documented-build','below-documented-build','feature-unverified']);
 a.deepEqual(codes([r('a','script',{features:['script-v2']})],{build:'3.5.4'}),['explicit-build-needed']);
});
t('invalid/ambiguous routes, duplicate IDs and row+findings budget',()=>{
 a.equal(inspect([r('a','body'),r('a','script')]).status,'invalid');
 for(const path of ['https://fixture.invalid/a/../b','https://fixture.invalid/news?q=1','https://user@fixture.invalid/'])a.equal(inspect([r('a','body',{route:{...route,value:path}})]).status,'invalid');
 a.equal(inspect(Array.from({length:257},(_,i)=>r('a'+i,'body'))).status,'invalid');
 a.equal(inspect(Array.from({length:50},(_,i)=>r('a'+i,'body'))).truncated,true);
});
