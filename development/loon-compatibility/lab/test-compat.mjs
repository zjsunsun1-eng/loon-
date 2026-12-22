import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {gzipSync, gunzipSync} from 'node:zlib';
import {test} from 'node:test';

const code = readFileSync(new URL('./compat-probe.js', import.meta.url), 'utf8');
const conf = readFileSync(new URL('./Compat-Lab-1028.plugin', import.meta.url), 'utf8');
const bytes = x => typeof x === 'string' ? new Uint8Array(Buffer.from(x)) : x;
const body = JSON.stringify({fixture:true,version:1,items:[
  {id:1,kind:'normal',paid:true}, {id:2,kind:'fixture-promotion',paid:true},
  {id:3,kind:'fixture-promotion',paid:false}, {id:4,kind:'future',metadata:{nested:[1,2]}}
]});
function call(over = {}) {
  const {url='http://192.0.2.10:18283/loon-lab/feed', method='GET', enabled={lab_enabled:true},
    responseStatus=200, headers={'Content-Type':'application/json'}, input=bytes(body)} = over;
  const results=[];
  runInNewContext(code, {
    $request:{url,method},
    $response:{status:responseStatus,headers,body:input},
    $argument:enabled, Uint8Array,
    $done:value=>results.push(value)
  }, {timeout:200});
  assert.equal(results.length,1);
  return results[0];
}
test('declarative lab is disabled by default, without MitM or production URLs', () => {
  assert.match(conf,/lab_enabled = switch,false/);
  assert.doesNotMatch(conf,/\[MitM\]|https:|script-path=.*https|^hostname\s*=/im);
  assert.match(conf,/requires_body=true, binary_body_mode=true/);
  const request=conf.split('\n').find(l=>l.startsWith('request '));
  const mock=conf.split('\n').find(l=>l.includes('response.body.mock('));
  const script=conf.split('\n').find(l=>l.startsWith('response ')&&l.includes('then script('));
  assert.match(request,/headers\$/);
  assert.match(mock,/mock\$/);
  assert.match(script,/\(\?:feed\|bytes\)\$/);
});
test('positive filters exact proof and preserves sibling fields/order', () => {
  const res=JSON.parse(Buffer.from(call().body).toString());
  assert.deepEqual(res,{fixture:true,version:1,items:JSON.parse(body).items.filter(x=>x.id!==2)});
});
test('typed false leaves original untouched',()=>assert.equal(call({enabled:{lab_enabled:false}}).body,undefined));
test('missing parameter does not enable a feature',()=>assert.equal(call({enabled:null}).body,undefined));
test('truthy string does not enable a feature',()=>assert.equal(call({enabled:{lab_enabled:'true'}}).body,undefined));
test('structured JSON argument can be decoded',()=>assert.ok(call({enabled:'{"lab_enabled":true}'}).body));
test('invalid serialized argument is safe',()=>assert.equal(call({enabled:'{"bad"'}).body,undefined));
test('unknown target and added query fail guard',()=>{
  for(const url of ['http://example.invalid/feed','http://192.0.2.10:18283/loon-lab/feed?x=1','http://192.0.2.10:18283/loon-lab/mock'])
    assert.equal(call({url}).body,undefined);
});
test('unexpected method passes through',()=>assert.equal(call({method:'POST'}).body,undefined));
test('non-success response passes through',()=>assert.equal(call({responseStatus:403}).body,undefined));
test('wrong type passes through',()=>assert.equal(call({headers:{'Content-Type':'text/plain'}}).body,undefined));
test('case-insensitive header and media-type parameters are accepted',()=>{
  assert.ok(call({headers:{'content-type':'APPLICATION/JSON; charset=UTF-8'}}).body);
});
test('invalid JSON passes through',()=>assert.equal(call({input:bytes('{bad')}).body,undefined));
test('unknown objects, missing list, and broad paid signals pass through',()=>{
  for(const input of ['{}','{"fixture":true,"items":0}','{"fixture":true,"items":[{"paid":true}]}'])
    assert.equal(call({input:bytes(input)}).body,undefined);
});
test('non-ASCII fixture leaves bytes unchanged',()=>assert.equal(call({input:bytes('{"fixture":true,"items":["雪"]}')}).body,undefined));
test('empty, over cap, and unexpected representation pass through',()=>{
  for(const input of [new Uint8Array(0),new Uint8Array(4097),body])
    assert.equal(call({input}).body,undefined);
});
test('byte path preserves all 256 possible byte values',()=>{
  const input=Uint8Array.from({length:256},(_,i)=>i);
  const result=call({url:'http://192.0.2.10:18283/loon-lab/bytes',input,headers:{'Content-Type':'application/octet-stream'}});
  assert.deepEqual(result.body,input);assert.notEqual(result.body,input);
});
test('compressed body and unsupported coding are not touched by fixture script',()=>{
  for (const coding of ['gzip','br','dcb','unknown']) {
    const b=bytes(gzipSync(body)); assert.equal(call({input:b,headers:{'Content-Type':'application/json','Content-Encoding':coding}}).body,undefined);
  }
});
test('offline Node gzip golden vector and corruption boundary, not Loon $utils',()=>{
  const zipped=gzipSync(body); assert.equal(gunzipSync(zipped).toString(),body);
  assert.throws(()=>gunzipSync(zipped.subarray(0,-5)));
  assert.throws(()=>gunzipSync(Buffer.from('not gzip')));
});
test('sanitized synthetic capture replay: JSON, bytes, gzip and error',()=>{
  const trace=JSON.parse(readFileSync(new URL('./synthetic.har',import.meta.url),'utf8'));
  for(const {request,response,_expectEdited} of trace.log.entries){
    const headers=Object.fromEntries(response.headers.map(h=>[h.name,h.value]));
    const c=response.content;
    const input=new Uint8Array(Buffer.from(c.text,c.encoding==='base64'?'base64':'utf8'));
    const result=call({url:request.url,method:request.method,responseStatus:response.status,input,headers});
    assert.equal(result.body!==undefined,_expectEdited);
    if(request.url.endsWith('/bytes')) assert.deepEqual(result.body,input);
    if(c.encoding==='base64' && request.url.endsWith('/feed')) assert.equal(gunzipSync(input).toString(),body);
    if(request.url.endsWith('/feed') && response.status===200 && c.encoding!=='base64'){
      assert.deepEqual(JSON.parse(Buffer.from(result.body)).items.map(x=>x.id),[1,3,4]);
    }
  }
});
