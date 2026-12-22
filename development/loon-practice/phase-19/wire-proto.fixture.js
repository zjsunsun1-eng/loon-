/* Portable tests: run after wire-proto.js or require directly. */
(function(root,factory){
  'use strict';
  if(typeof module==='object' && module && module.exports) module.exports=factory(require('./wire-proto.js'));
  else root.wireProtoFixture=factory(root.PortableProto);
}(this,function(p){
  'use strict';
  var names=[];
  function ok(name,v){if(!v)throw new Error('failed: '+name);names.push(name);}
  function bytes(a){return new Uint8Array(a);}
  function same(a,b){return a.length===b.length && b.every(function(x,i){return a[i]===x;});}
  function unchanged(a,code,limits){var r=p.removeDemoPromo(a,limits);return !r.changed && r.bytes===a && (code?(!r.ok && r.code===code):r.ok);}
  var a=bytes([8,150,1,21,1,2,3,4,26,3,255,255,0,49,1,2,3,4,5,6,7,8]);
  var ins=p.inspect(a), old=p.removeDemoPromo(a);
  ok('inspect mixed wire widths',ins.ok && same(ins.fields.map(function(f){return f.wire;}),[0,5,2,1]));
  ok('LEN payload offsets skip prefix',ins.fields[2].start===8 && ins.fields[2].payloadStart===10 && ins.fields[2].payloadEnd===13);
  ok('unknown payloads opaque',old.ok && old.bytes===a && !old.changed);
  var normal=[34,5,8,2,26,1,255], promo=[34,2,8,1], ext=[136,0,129,0], unknown=[58,2,8,1];
  var src=bytes(ext.concat(promo,normal,unknown,promo));
  var r=p.removeDemoPromo(src);
  ok('repeated synthetic promo cards removed',r.ok && r.changed && r.removed===2);
  ok('keep exact order source spans',same(r.bytes,ext.concat(normal,unknown)));
  ok('source never mutated',same(src,ext.concat(promo,normal,unknown,promo)));
  ok('second pass idempotent',unchanged(r.bytes));
  ok('noncanonical 1 is deliberately not promotional',unchanged(bytes([34,3,8,129,0])));
  ok('missing marker is not promotional',unchanged(bytes([34,2,16,1])));
  ok('nested unknown LEN is not recursively scanned',unchanged(bytes([34,4,18,2,8,1])));
  ok('duplicate discriminator aborts earlier cuts',unchanged(bytes(promo.concat([34,4,8,1,8,1])),'E_SCHEMA'));
  ok('wrong wire discriminator aborts',unchanged(bytes([34,2,10,0]),'E_SCHEMA'));
  ok('wrong wire wrapper aborts',unchanged(bytes(promo.concat([32,1])),'E_SCHEMA'));
  ok('nested declared field cannot consume next top-level record',unchanged(bytes([34,2,10,2,8,1]),'E_TRUNCATED'));
  ok('group rejected',unchanged(bytes(promo.concat([59,60])),'E_WIRE'));
  ok('wire type 7 rejected',unchanged(bytes([63]),'E_WIRE'));
  ok('field zero rejected',unchanged(bytes([0,1]),'E_TAG'));
  ok('numeric overflow uint32 tag rejected',unchanged(bytes([255,255,255,255,16]),'E_VARINT'));
  ok('uint31 length overflow rejected',unchanged(bytes([10,128,128,128,128,8]),'E_VARINT'));
  ok('numeric overflow uint64 rejected',unchanged(bytes([8,255,255,255,255,255,255,255,255,255,2]),'E_VARINT'));
  ok('max uint64 scalar untouched',unchanged(bytes([8,255,255,255,255,255,255,255,255,255,1])));
  ok('max legal field number',p.inspect(bytes([248,255,255,255,15,0])).fields[0].number===536870911);
  ok('truncated fixed-width safe',unchanged(bytes([13,1,2,3]),'E_TRUNCATED'));
  ok('budget bytes',unchanged(bytes(promo),'E_LIMIT',{maxBytes:3}));
  ok('budget aggregate fields',unchanged(bytes(promo.concat(promo)),'E_LIMIT',{maxFields:3}));
  ok('budget card length',unchanged(bytes(promo),'E_LIMIT',{maxCardBytes:1}));
  ok('tight zero budget permits empty payload',unchanged(bytes([]),null,{maxBytes:0,maxFields:0,maxCardBytes:0}));
  ok('cannot raise safety budget',unchanged(bytes([]),'E_LIMIT',{maxBytes:262145}));
  var wrapped=bytes([255,255].concat(normal,promo,[255])).subarray(2,2+normal.length+promo.length);
  ok('subarray relative offset and complete removals',same(p.removeDemoPromo(wrapped).bytes,normal) && p.inspect(wrapped).fields[0].start===0 && p.removeDemoPromo(bytes(promo)).bytes.length===0);
  ok('wrong input format rejected',unchanged([34,2,8,1],'E_INPUT') && unchanged(new Uint16Array([1,2]),'E_INPUT'));
  return Object.freeze(names);
}));
