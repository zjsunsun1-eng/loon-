/* Developer-only synthetic fixtures; API parser is lexical/static, not Loon execution. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory(require('./loon-rule-parser.js'));
  else root.structuredRuleFixture=factory(root.LoonRuleParser);
}(this,function(api){
  'use strict';
  var checks=[], dollar=String.fromCharCode(36), back=String.fromCharCode(96);
  function v(n){return dollar+'{'+n+'}';}
  function check(name,condition){if(!condition)throw new Error('FAIL '+name);checks.push(name);}
  function p(s,mode,types){return api.parse(s,{dialect:mode||'rewrite-v2',types:types||{}});}
  function err(raw,code,mode,types){var a=p(raw,mode,types);return !a.ok&&a.code===code&&a.raw===raw&&!('ast' in a);}
  var prefix='request if '+v('url')+' ~= /demo/';
  var meth=v('request.method')+' == "GET"', enabled=v('enabled')+' == false';
  var a=p(prefix+' || '+meth+' && '+enabled+' then request.header.set("X","(a,then|b)")','rewrite-v2',{enabled:'boolean'});
  check('comparisons-and-or-precedence',a.ok&&a.ast.condition.kind==='or'&&a.ast.condition.right.kind==='and');
  a=p('request if ('+v('url')+' ~= /demo/ || '+meth+') && '+enabled+' then request.header.del("X")','rewrite-v2',{enabled:'boolean'});
  check('grouping-changes-precedence',a.ok&&a.ast.condition.kind==='and'&&a.ast.condition.left.kind==='or');
  a=p(prefix+' then request.header.del("X") | request.header.set("X","text | then, ()")');
  check('ordered-actions-and-quoted-delimiters',a.ok&&a.ast.actions.length===2&&a.ast.actions[1].args[1].value==='text | then, ()');
  a=p('response if '+v("response.header['X-Cache']")+' == null then response.json.replace("data.state", false)');
  check('lowercased-header-and-distinct-null-false',a.ok&&a.ast.condition.left.header==='x-cache'&&a.ast.condition.right.value===null&&a.ast.actions[0].args[1].value===false);
  check('strict-header-and-phase-type',err('request if '+v("request.header['X-Cache']")+' == 2 then request.header.del("X")','E_TYPE')&&err('request if '+v('response.status')+' == 200 then request.header.del("X")','E_PHASE'));
  check('undeclared-and-body-variable-reject',err('request if '+v('hidden')+' == false then request.header.del("X")','E_VARIABLE')&&err('request if '+v('request.body')+' == "x" then request.header.del("X")','E_VARIABLE'));
  var captures='request if '+v('url')+' ~= /items\\/([0-9]+)(?:\\/a)?/ as item';
  a=p(captures+' then request.header.set("X", "prefix='+v('item.1')+'")');
  check('capture-groups-and-template-bounds',a.ok&&a.ast.condition.right.groups===1&&a.ast.actions[0].args[1].parts[1].scope==='capture');
  check('capture-optional-branch-refused',err(captures+' || '+meth+' then request.header.set("X","'+v('item.1')+'")','E_CAPTURE'));
  check('capture-out-of-range-refused',err(captures+' then request.header.set("X","'+v('item.2')+'")','E_CAPTURE'));
  check('capture-does-not-leak-to-script',err(captures+' then script("demo.js")','E_CAPTURE','script-v2'));
  a=p(prefix+' then request.body.replace(/old=([0-9]+)/, "value='+dollar+'1")');
  check('action-local-capture-remains-literal',a.ok&&a.ast.actions[0].args[1].value==='value='+dollar+'1');
  check('action-local-capture-does-not-leak-to-url',err(prefix+' then url.replace("https://example.invalid/'+dollar+'1")','E_CAPTURE'));
  check('redirect-mandatory-url-guard',err(prefix+' || '+meth+' then redirect(302,"https://example.invalid")','E_GUARD')&&p(prefix+' && '+meth+' then redirect(307,"https://example.invalid")').ok);
  check('redirect-two-mandatory-url-guards-rejected',err(prefix+' && '+v('url')+' ~= /feed/ then url.replace("https://example.invalid")','E_GUARD'));
  a=p(prefix+' then request.header.set(["X","Y"],["1","2"])');
  check('batch-shape-aligned',a.ok&&a.ast.actions[0].args[1].items[1].value==='2'&&err(prefix+' then request.header.set(["X","Y"],["1"])','E_ACTION'));
  a=p(prefix+' then request.header.set("X", '+back+'literal '+v('hidden')+back+back+'tick'+back+')');
  check('raw-strings-are-single-literal-with-doubled-backticks',a.ok&&a.ast.actions[0].args[1].value==='literal '+v('hidden')+back+'tick');
  a=p(prefix+' then request.header.set("X", "\\'+v('hidden')+'")');
  check('escaped-template-opener-is-literal',a.ok&&a.ast.actions[0].args[1].value===v('hidden'));
  a=p('request if '+v('url')+' ~= /foo[\\/](a|b)/im then request.header.del("X")');
  check('regex-class-slash-and-flags',a.ok&&a.ast.condition.right.flags==='im'&&a.ast.condition.right.groups===1);
  check('unsupported-or-invalid-regex-syntax',err('request if '+v('url')+' ~= /foo/g then request.header.del("X")','E_REGEX')&&err('request if '+v('url')+' ~= /foo(/ then request.header.del("X")','E_REGEX'));
  a=p('response if ('+v('url')+' ~= /a/ || '+v('url')+' ~= /b/) && '+v('response.status')+' == 200 then script("fixture.js",{'+v('enabled')+'}) with enable='+v('enabled')+', timeout=10','script-v2',{enabled:'boolean'});
  check('response-script-mandatory-all-branches-and-typed-binding',a.ok&&a.ast.actions[0].args[1].items[0].type==='boolean'&&a.ast.options[1].value.value===10);
  check('response-script-missing-or-optional-url-guard',err('response if '+v('response.status')+' == 500 then script("fixture.js")','E_GUARD','script-v2')&&err('response if '+v('url')+' ~= /a/ || '+v('response.status')+' == 500 then script("fixture.js")','E_GUARD','script-v2'));
  check('generic-and-cron-options',p('generic then script("fixture.js") with tag="A,B"','script-v2').ok&&p('cron "0 8 * * *" then script("fixture.js")','script-v2').ast.trigger.value==='0 8 * * *'&&err('generic then script("fixture.js") with requires_body=true','E_OPTION','script-v2'));
  check('script-dynamic-path-and-option-duplicate-reject',err('generic then script('+v('filename')+')','E_ACTION','script-v2',{filename:'string'})&&err('generic then script("fixture.js") with enable=true,enable=false','E_OPTION','script-v2'));
  a=p('http-response ^https:\\/\\/example\\.invalid script-path=fixture.js, argument={enabled,level}, enabled={enabled}','script-legacy',{enabled:'boolean',level:'number'});
  check('legacy-regex-mode-and-bindings',a.ok&&a.ast.kind==='legacy-script'&&a.ast.pattern.flags==='i'&&a.ast.options[1].value.items[1].type==='number');
  a=p('^https://example\\.invalid header-add X-Test "one two"','rewrite-legacy');
  check('legacy-rewrite-raw-operand-safe',a.ok&&a.ast.action.args[1]==='"one two"');
  a=p('text = input,123,tag=名称','argument');
  check('argument-default-is-not-numeric-without-type',a.ok&&a.ast.defaultValue==='123'&&a.ast.type==='string');
  a=p('rank = select,1,2,3,type=number','argument');
  check('argument-numeric-select-default-and-choices',a.ok&&a.ast.defaultValue===1&&a.ast.values.join()==='1,2,3');
  check('argument-missing-boolean-false-distinct',p('note = input,type=string','argument').ast.hasDefault===false&&p('enabled = switch,false','argument').ast.defaultValue===false);
  check('preserve-unsupported-raw-and-safe-limits',err('  '+prefix+' then request.body.mock("json", "{}")  ','E_ACTION')&&err('x'.repeat(8193),'E_LIMIT'));
  var many={}, index;
  for(index=0;index<92;index++)many['p'+index]='boolean';
  check('full-92-parameter-scope-works',p('request if '+v('p91')+' == false then request.header.del("X")','rewrite-v2',many).ok);
  for(index=92;index<257;index++)many['p'+index]='boolean';
  check('parameter-binding-scope-remains-bounded',err(prefix+' then request.header.del("X")','E_LIMIT','rewrite-v2',many));
  check('bare-reject-preserved-without-guessing-default-status',err(prefix+' then reject','E_SYNTAX'));
  return Object.freeze(checks);
}));
