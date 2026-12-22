'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {applyCandidate:candidate,applyFrozen:stable,METHODS,MAX_BYTES,MAX_COUNT,MAX_DEPTH}=require('./validator.cjs');
const u8=(...values)=>Buffer.from(values), cat=(...values)=>Buffer.concat(values);
const i32=value=>{const b=Buffer.alloc(4);b.writeInt32BE(value);return b};
const i16=value=>{const b=Buffer.alloc(2);b.writeInt16BE(value);return b};
const full=(method,body,seq=17)=>cat(u8(0x80,1,0,2),i32(Buffer.byteLength(method)),Buffer.from(method),i32(seq),body);
const field=(type,id,data)=>cat(u8(type),i16(id),data);
const struct=(...fields)=>cat(...fields,u8(0));
const strings=s=>cat(i32(Buffer.byteLength(s)),Buffer.from(s));
const list=(t,...items)=>cat(u8(t),i32(items.length),...items);
const response=(...rows)=>struct(field(15,0,list(12,...rows)));
const valid=struct(field(2,1,u8(1)),field(11,2,strings('合成宣传')),field(8,3,i32(123)));
const badge=u8(12,0,0,2,0,1,1,2,0,7,0,0,0);
const on={hide_banner:true,hide_badge:true};
const same=(a,b)=>assert.deepEqual(Buffer.from(a),Buffer.from(b));
const cap=(method,body=valid,seq)=>full(method,response(body),seq);

for(let k=0;k<4;k++)test('all switch states '+k,()=>{
  const opts={hide_banner:!!(k&1),hide_badge:!!(k&2)};
  for(const [kind,frame] of [
    ['card',cap(METHODS.card)],
    ['activity',cap(METHODS.activity)],
    ['badge',full(METHODS.badge,badge)]
  ]){
    const expected=(kind==='card'?opts.hide_banner:opts.hide_badge);
    const actual=candidate(frame,opts);
    same(actual,stable(frame,opts));
    assert.equal(Buffer.compare(Buffer.from(actual),frame)!==0,expected);
  }
});
test('keeps exact header including signed sequence, with nonzero buffer offset',()=>{
  for(const method of [METHODS.card,METHODS.activity])for(const seq of [0,0x7fffffff,-1,-2147483648]){
    const inner=cap(method,valid,seq), outer=cat(u8(99,88,77),inner,u8(55));
    const f=outer.subarray(3,-1), expected=full(method,response(),seq);
    same(candidate(f,on),expected);
    same(f,inner);
  }
});
test('sequence separation is independent of call order; changed result is idempotent',()=>{
  const a=cap(METHODS.card,valid,1),b=cap(METHODS.card,valid,9),c=cap(METHODS.activity,valid,61);
  for(const [sample,method,seq] of [[b,METHODS.card,9],[a,METHODS.card,1],[c,METHODS.activity,61],[b,METHODS.card,9]]){
    const out=candidate(sample,on);same(out,full(method,response(),seq));assert.strictEqual(candidate(out,on),out);
  }
});
test('exact badge only; original sequence and false-stop tail are preserved',()=>{
  const f=full(METHODS.badge,badge,90),o=Buffer.from(f);o[12+METHODS.badge.length+6]=0;
  same(candidate(f,on),o);assert.strictEqual(candidate(o,on),o);
  for(const tail of [cat(badge,u8(0)),badge.subarray(0,-1),u8(12,0,0,2,0,1,2,2,0,7,0,0,0),response(valid)]){
    const f=full(METHODS.badge,tail);assert.strictEqual(candidate(f,on),f);
  }
});
test('regular media/sync/note/login and near-name unknown methods untouched',()=>{
  for(const method of ['getResource','getSyncChunk','getNote','getSession',METHODS.card+'Other','GETMARKETINGPROMOTIONCARDV4']){
    const f=full(method,u8(255,254,253,252,0));assert.strictEqual(candidate(f,on),f);
  }
});
test('strict response marker; unsupported and incomplete envelopes pass through',()=>{
  const f=cap(METHODS.card),bad=Buffer.from(f);bad[3]=1;
  const negative=Buffer.from(f);negative.writeInt32BE(-1,4);
  for(const q of [bad,negative,f.subarray(0,7),f.subarray(0,12+METHODS.card.length),cat(f,u8(0)),new Uint8Array(MAX_BYTES+1)]){
    assert.strictEqual(candidate(q,on),q);
  }
  for(const q of [null,'string',Buffer.alloc(0)])assert.strictEqual(candidate(q,on),q);
});
test('negative, huge, wrong-container and impossible counts pass through',()=>{
  for(const body of [
    cat(u8(15,0,0,12),i32(-1),u8(0)),
    cat(u8(15,0,0,12),i32(MAX_COUNT+1),u8(0)),
    cat(u8(15,0,0,12),i32(2),valid,u8(0)),
    cat(u8(15,0,0,8),i32(1),i32(0),u8(0)),
    response()
  ]){
    const f=full(METHODS.card,body);assert.strictEqual(candidate(f,on),f);
  }
});
test('reproduces legacy bad-boolean removal and candidate protects malformed frame',()=>{
  const f=cap(METHODS.card,struct(field(2,1,u8(2))));
  assert.notDeepEqual(Buffer.from(stable(f,on)),f);assert.strictEqual(candidate(f,on),f);
  const nested=cap(METHODS.activity,struct(field(15,1,list(2,u8(0),u8(255)))));
  assert.strictEqual(candidate(nested,on),nested);
});
test('truncated/negative strings, extra root fields, repeated fields, unrecognized types preserved',()=>{
  const anomalies=[
    response(struct(field(11,1,cat(i32(45),u8(0))))),
    response(struct(field(11,1,i32(-1)))),
    struct(field(15,0,list(12,valid)),field(8,1,i32(17))),
    response(struct(field(8,1,i32(2)),field(8,1,i32(3)))),
    response(struct(field(19,1,u8(0))))
  ];
  for(const x of anomalies){const f=full(METHODS.activity,x);assert.strictEqual(candidate(f,on),f);}
});
test('known bounded nested lists/maps/sets/strings skip structurally',()=>{
  const map=cat(u8(11,12),i32(1),strings('名'),valid);
  const nested=struct(field(13,1,map),field(14,2,list(6,i16(-1),i16(999))),
    field(15,3,list(12,valid,valid)),field(4,4,Buffer.alloc(8)),field(10,5,Buffer.alloc(8)),field(3,6,u8(255)));
  for(const method of [METHODS.card,METHODS.activity])same(candidate(cap(method,nested),on),full(method,response()));
});
test('depth, node budget and inherited/non-boolean switches fail open',()=>{
  let deep=valid;for(let j=0;j<MAX_DEPTH+2;j++)deep=struct(field(12,1,deep));
  const f=cap(METHODS.card,deep);assert.strictEqual(candidate(f,on),f);
  const many=list(3,...Array(MAX_COUNT).fill(u8(0)));
  const wide=cap(METHODS.card,struct(...Array.from({length:9},(_,i)=>field(15,i+1,many))));
  assert.strictEqual(candidate(wide,on),wide);
  const ok=cap(METHODS.card);for(const opts of [Object.create(on),{hide_banner:1},{hide_banner:'true'},{}])assert.strictEqual(candidate(ok,opts),ok);
});

if(process.env.BENCH==='1'){
  const f=full(METHODS.card,response(...Array(MAX_COUNT).fill(valid))); const times=[];
  for(let j=0;j<14;j++){
    const t=process.hrtime.bigint();same(candidate(f,on),full(METHODS.card,response()));
    if(j>=4)times.push(Number(process.hrtime.bigint()-t)/1e6);
  }
  const ms=times.sort((a,b)=>a-b);
  console.log('BENCH '+JSON.stringify({bytes:f.length,structs:MAX_COUNT,samples:10,median_ms:(ms[4]+ms[5])/2,scope:'synthetic Node VM including startup; not Loon'}));
}
