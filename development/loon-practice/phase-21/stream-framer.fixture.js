/* Synthetic portable tests; may use Node without Node-only operations. */
(function(root,factory){
  'use strict';
  if(typeof module==='object' && module && module.exports) module.exports=factory(require('./stream-framer.js'));
  else root.streamFramerFixture=factory(root.StreamFramer);
}(this,function(api){
  'use strict';
  var names=[];
  function bytes(text){
    var u=encodeURIComponent(text),out=[],i;
    for(i=0;i<u.length;i++){
      if(u.charAt(i)==='%'){out.push(parseInt(u.slice(i+1,i+3),16));i+=2;}
      else out.push(u.charCodeAt(i));
    }
    return new Uint8Array(out);
  }
  function join(a,b){var o=new Uint8Array(a.length+b.length);o.set(a);o.set(b,a.length);return o;}
  function same(a,b){return a.length===b.length && Array.prototype.every.call(a,function(x,i){return b[i]===x;});}
  function check(name,val){if(!val)throw new Error('FAIL '+name);names.push(name);}
  function run(mode,input,limits,split){
    var x=typeof input==='string'?bytes(input):input, f=api.create(mode,limits), i=0,p=0,end;
    if(split){
      for(;p<x.length;p=end){end=Math.min(x.length,p+split);if(!f.push(i++,x.subarray(p,end)))break;}
    }else f.push(0,x);
    return {x:x,out:f.finish(x),f:f};
  }
  function kept(r){return r.out.ok&&!r.out.changed&&r.out.bytes===r.x;}
  function fallback(r,code){return !r.out.ok&&!r.out.changed&&r.out.bytes===r.x&&r.out.code===code;}
  var j='{"kind":"demo.promo","scope":"synthetic-display"}';
  var jSwap='{"\\u0073cope":"synthetic-display", "kind":"demo\\u002epromo"}';
  var normal='{"title":"正常😀"}\r\n';
  var s='event: demo.promo\r\n'+'data: '+j+'\r\n\r\n';
  var control='id: 3\rretry: 123\r\r';
  var h='event: demo.promo\n'+'data: '+j+'\n';
  var msg=control+s+':keep-alive\n\nevent: end\ndata:[DONE]\n\n';
  var r=run('sse',msg,undefined,1);
  check('sse-cross-crlf-chunks-control-spans',r.out.ok&&r.out.removed===1&&same(r.out.bytes,bytes(msg.replace(s,''))));
  check('sse-unknown-text-kept',kept(run('sse','event: unknown\ndata: [plain]\n\n')));
  check('sse-field-order-and-lone-cr',run('sse','data:'+j+'\revent:demo.promo\r\r',undefined,2).out.removed===1);
  check('sse-id-protected',kept(run('sse',h+'id:\n\n')));
  check('sse-retry-protected',kept(run('sse',h+'retry: 123\n\n')));
  check('sse-comment-protected',kept(run('sse',h+': ping\n\n')));
  check('sse-unknown-field-protected',kept(run('sse',h+'x: future\n\n')));
  check('sse-multiline-protected',kept(run('sse',h+'data:\n\n')));
  check('sse-terminal-and-empty-blocks-protected',kept(run('sse','\r\n\ndata: [DONE]\n\n')));
  check('sse-bom-first-frame-protected',kept(run('sse','\uFEFF'+s,undefined,1)));
  check('sse-later-frame-after-bom-can-be-removed',same(run('sse','\uFEFF'+s+s,undefined,1).out.bytes,bytes('\uFEFF'+s)));
  check('sse-eof-without-blank-rolls-back',fallback(run('sse',s+h),'E_TRUNCATED'));
  check('sse-malformed-known-data-rolls-back',fallback(run('sse',s+'event:demo.promo\ndata:{broken}\n\n'),'E_JSON'));
  var n=run('ndjson',normal+j+'\n'+jSwap+'\r\nnull\n[]\n\n',undefined,1);
  check('ndjson-split-utf8-mixed-breaks-escaped-keys',n.out.ok&&n.out.removed===2&&same(n.out.bytes,bytes(normal+'null\n[]\n\n')));
  check('ndjson-duplicate-members-and-extra-protected',kept(run('ndjson','{"kind":"demo.promo","kind":"demo.promo","scope":"synthetic-display"}\n'+j.replace('}',',"id":7}')+'\n')));
  check('ndjson-terminal-primitive-protected',kept(run('ndjson','"[DONE]"\n1\nfalse\n')));
  check('ndjson-missing-newline-atomic-rollback',fallback(run('ndjson',j+'\n'+j),'E_TRUNCATED'));
  check('ndjson-lone-cr-refused',fallback(run('ndjson',j+'\ra\n',undefined,1),'E_DELIMITER'));
  check('ndjson-malformed-json-atomic-rollback',fallback(run('ndjson',j+'\n{invalid}\n'),'E_JSON'));
  check('utf8-surrogate-all-or-nothing',fallback(run('ndjson',join(bytes(j+'\n"'),new Uint8Array([237,160,128,34,10])),undefined,1),'E_UTF8'));
  check('utf8-overlong-all-or-nothing',fallback(run('sse',join(bytes(s+': '),new Uint8Array([192,175,10,10])),undefined,1),'E_UTF8'));
  check('byte-cap',fallback(run('ndjson',j+'\n',{maxBytes:10}),'E_LIMIT'));
  check('line-limit-excludes-delimiter',kept(run('ndjson','null\r\n',{maxLineBytes:4,maxFrameBytes:6},1)));
  check('frame-limit-includes-delimiter',fallback(run('ndjson','null\r\n',{maxFrameBytes:5},1),'E_LIMIT'));
  check('chunk-limit',fallback(run('ndjson','null\n',{maxChunks:1},1),'E_LIMIT'));
  var seq=api.create('ndjson'), x=bytes(j+'\n');
  check('sequence-gap-cannot-commit',!seq.push(1,x)&&seq.finish(x).bytes===x);
  var miss=api.create('ndjson');miss.push(0,x);
  var suffix=join(x,bytes(normal));
  check('missing-suffix-cannot-commit',miss.finish(suffix).bytes===suffix);
  var mism=api.create('ndjson');mism.push(0,x);
  var alt=bytes(j.replace('demo','xxxx')+'\n');
  check('same-size-different-bytes-cannot-commit',mism.finish(alt).code==='E_MISMATCH');
  var c=api.create('sse'), original=bytes(s);c.push(0,original);
  check('cancellation-releases-and-finish-is-once',c.cancel()&&!c.cancel()&&c.finish(original).code==='E_CANCELLED'&&c.finish(original).code==='E_STATE');
  var copy=api.create('ndjson'), mutable=bytes(j+'\n');copy.push(0,mutable);mutable[0]=0;
  check('chunk-state-copies-input',copy.finish(x).removed===1);
  check('empty-body-and-empty-frames',kept(run('sse',''))&&kept(run('ndjson','\r\n\n')));
  return Object.freeze(names);
}));
