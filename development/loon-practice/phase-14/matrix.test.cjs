'use strict';
const {inspect}=require('../phase-13/config/lint.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const mk=(id,role,opts={})=>({id,role,phase:'response',route:{kind:'literal-path',value:'https://fixture.invalid/display'},...opts});
const clauses=[
 ['request Header and response Script only', [mk('layout','header',{phase:'request'}),mk('feed','script')],{},[]],
 ['cross-plugin body and Script', [mk('timeline','body'),mk('surface','script')],{},['body-rewrite-can-suppress-script']],
 ['two body writers with final order unknown', [mk('one','body'),mk('two','body')],{},['body-actions-order-sensitive']],
 ['same route scripts with complementary toggle', [mk('list','script',{flags:{v:true}}),mk('topic','script',{flags:{v:false}})],{},[]],
 ['near path is not literal match', [mk('one','body'),mk('two','body',{route:{kind:'literal-path',value:'https://fixture.invalid/display_extra'}})],{},[]],
 ['unknown regex scope', [mk('one','body'),mk('two','script',{route:{kind:'opaque'}})],{},['route-overlap-unknown']],
 ['request mock/terminal and later writer', [mk('one','terminal',{phase:'request'}),mk('two','script')],{},['request-terminal-short-circuit']],
 ['current opt-out and missing explicit Build', [mk('one','body',{flags:{promo:true},features:['rewrite-v2']}),mk('two','script',{features:['script-v2']})],{activeFlags:{promo:false}},['explicit-build-needed']]
];
for(const [name,input,opts,want] of clauses)test(name,()=>{const r=inspect(input,opts);assert.equal(r.status,'partial-metadata');assert.deepEqual(r.findings.map(x=>x.reason),want);});
