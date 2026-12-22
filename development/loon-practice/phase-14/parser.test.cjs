'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { parseConfig, LIMIT } = require('./parser.cjs');
const guard = '${url} ~= /^https:\\/\\/demo\\.test\\/x$/';
const response = condition => 'response if ' + condition + ' then response.json.delete("payload.promotion")';
test('declared switch and anchored v2 selector', () => {
  const out = parseConfig('[Argument]\r\nenabled = switch,true\r\n[Rewrite]\r\n' + response(guard + ' && ${enabled} == true'), {name:'demo.config'});
  assert.deepEqual(out.unknown, []);
  assert.deepEqual(out.rows[0].flags, { enabled: true });
  assert.equal(out.rows[0].line, 4);
  assert.equal(out.rows[0].role, 'body');
  assert.equal(out.rows[0].source, 'demo.config');
});
test('opaque optional, unanchored, unsupported and modified regexes', () => {
  for (const condition of [guard + ' || ${enabled} == true', '${url} ~= /demo/', guard + 'g', guard + ' && ${response.status} == 200']) {
    const out = parseConfig('[Rewrite]\n' + response(condition));
    assert.equal(out.unknown.length, 1);
    assert.equal(out.rows[0].opaque, true);
  }
});
test('script enable and guarded flags', () => {
  const pre = '[Argument]\nenabled = switch,true\n[Script]\n';
  const line = 'response if ' + guard + ' then script("fixture.js", {${enabled}}) with requires_body=true, enable=';
  assert.deepEqual(parseConfig(pre + line + '${enabled}').rows[0].flags, {enabled:true});
  assert.equal(parseConfig(pre + line + 'false').rows.length, 0);
  assert.equal(parseConfig(pre + line + 'false, enable=true').rows[0].opaque, true);
});
test('action chains preserve order and ignore quoted pipe/then', () => {
  const line = 'response if ' + guard + ' then response.header.set("X-Demo", "unused private | then value") | response.json.delete("payload.promotion")';
  const out = parseConfig('[Rewrite]\n' + line);
  assert.deepEqual(out.rows.map(r => r.role), ['header', 'body']);
  assert.equal(out.rows[0].header, 'x-demo');
  assert.match(out.rows[0].ruleKey, /^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(out), /unused private|payload.promotion/);
});
test('response mocks are terminal, distinct from body rewrite', () => {
  const out = parseConfig('[Rewrite]\nresponse if ' + guard + ' then response.body.mock("json", `{"x":1}`, 200)');
  assert.equal(out.rows[0].phase, 'response');
  assert.equal(out.rows[0].role, 'terminal');
});
test('legacy role detection remains opaque', () => {
  const out = parseConfig('[Script]\nhttp-response ^https:\\/\\/demo\\.test script-path=fixture.js,requires-body=true\n[Rewrite]\n^https://demo\\.test response-header-add X-Test 1');
  assert.deepEqual(out.rows.map(r => r.role), ['script', 'header']);
  assert.equal(out.rows[1].header, 'x-test');
  assert.ok(out.rows.every(r => r.opaque));
});
test('network sections are metadata only, with no target policy text', () => {
  const out = parseConfig('[MitM]\nhostname = *.demo.test, demo.test\n[Rule]\nDOMAIN-SUFFIX,demo.test,private_policy');
  assert.equal(out.rows.length, 0);
  assert.deepEqual(out.metadata.mitm.map(x => x.domain), ['*.demo.test', 'demo.test']);
  assert.equal(out.metadata.route[0].kind, 'suffix');
  assert.match(out.metadata.route[0].policyKey, /^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(out), /private_policy/);
});
test('line, payload, adapter mode and unknown-section safety checks', () => {
  assert.throws(() => parseConfig('x'.repeat(LIMIT.text + 1)), /byte limit/);
  assert.throws(() => parseConfig('', {mode:'unknown'}), /mode/);
  const out = parseConfig('[Rewrite]\n' + 'x'.repeat(LIMIT.line + 1) + '\n[Unrecognized]\nrawsecret');
  assert.deepEqual(out.unknown.map(x => x.reason), ['line limit exceeded','unknown section','unclassified line']);
  assert.doesNotMatch(JSON.stringify(out), /rawsecret/);
});
test('reserved flag names and conflicting predicates are opaque', () => {
  for (const tail of [' && ${__proto__} == true',' && ${enabled} == true && ${enabled} == false']) {
    const out = parseConfig('[Rewrite]\n' + response(guard + tail));
    assert.equal(out.rows[0].opaque, true);
  }
  assert.equal({}.polluted, undefined);
});
test('unknown action and undocumented Flag wrapper do not gain confidence', () => {
  const src = '[Rewrite]\n' + response(guard + ' && Flag("enabled") == true');
  assert.equal(parseConfig(src).rows[0].opaque, true);
  assert.deepEqual(parseConfig(src, {mode:'sanitized'}).rows[0].flags, {enabled:true});
  const weird = '[Rewrite]\nresponse if ' + guard + ' then response.body.unrecognized()';
  assert.equal(parseConfig(weird).rows[0].role, 'other');
  assert.equal(parseConfig(weird).rows[0].opaque, true);
});
test('dotted lookalikes, malformed outer calls and arity remain opaque',()=>{
 const prefix='[Rewrite]\nresponse if '+guard+' then ';
 for(const v of ['response.header.set.extra("x-test", "v")','response.json.replace("a") nonsense','response.body.mock() trailing','response.json.replace("a")','response.json.delete("a") trailing ("b")']){
   const x=parseConfig(prefix+v);assert.equal(x.rows[0].role,'other');assert.equal(x.rows[0].opaque,true);
 }
});
