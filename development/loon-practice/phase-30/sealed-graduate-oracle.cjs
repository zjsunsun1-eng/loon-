'use strict';
// Independent sealed P30 fixtures before developer candidate inspection.
const rows={
 removal:'{"type":"placement","channel":"funding-carousel","proof":{"paid":true,"disclosure":"trailboard-sponsor"},"safety":{"closure":false,"emergency":false},"navigation":null,"mapTiles":[],"commentThread":null,"id":"lab-row"}',
 ordinary:'{"type":"condition","id":"local-river","trail":"溪口🙂","navigation":{"route":"public-east"},"mapTiles":[{"x":21,"y":9}],"commentThread":{"ref":"trail-45"},"long":9223372036854775807,"power":1e400,"zero":-0,"exact":12.3000,"text":"\\u263a"}',
};
const tags=(r,replace)=>JSON.stringify({...JSON.parse(r),...replace});
const protects=[
 tags(rows.removal,{id:'actual-closure',safety:{closure:true,emergency:false}}),
 tags(rows.removal,{id:'warning',safety:{closure:false,emergency:true}}),
 tags(rows.removal,{id:'navigation',navigation:{path:'/trail/anchored',bookmark:'pre-rain'}}),
 tags(rows.removal,{id:'map',mapTiles:[{z:3,x:11,y:9}]}),
 tags(rows.removal,{id:'thread',commentThread:'public-county-11'}),
 tags(rows.removal,{id:'ambiguous-protection',safety:{closure:'false',emergency:false}}),
 tags(rows.removal,{unknownType:'bicycle-relay'}),
 tags(rows.removal,{campaignLabel:'payment-start'}),
 tags(rows.removal,{proof:{paid:true,disclosure:'TrailBoard-Sponsor'}}),
 tags(rows.removal,{mapTiles:{length:0}}),tags(rows.removal,{id:1}),
 rows.ordinary,'null','false','[]','3.2500e+5',
];
const masks=[{events:false,rail:false},{events:true,rail:false},{events:false,rail:true},{events:true,rail:true}];
const seeds=[489315,774331,902123,583921];
function trail(seed){
 const good=(raw)=>({raw,remove:false}),bad=(raw)=>({raw,remove:true});
 const shared=(seq,shift)=>seq.map((r,i)=>good(protects[(Math.imul(i+shift,1103515245)>>>0)%protects.length]));
 const a=[good(protects[0]),...shared(Array(30).fill(''),seed),bad(rows.removal),good(rows.ordinary),bad(rows.removal),good(protects[2])];
 const b=[good(protects[4]),...shared(Array(16).fill(''),seed^0x0483),bad(rows.removal.replace('"placement"','"pl\\u0061cement"')),good(rows.ordinary)];
 const p=' \n {"opaque":{"candidate":'+rows.removal+',"alpha":7.245e+2},"conditions":{"events":[ ';
 const q=' ],"links":{"archive":"/trail/anchor"}},"rail":[ ';
 const e=' ],"tail":{"caption":"护栏"}} \n';
 const body=p+a.map(x=>x.raw).join(', \n')+q+b.map(x=>x.raw).join(' ,\t ')+e;
 return {a,b,p,q,e,body};
}
function trailExpected(f,mask){
 const a=f.a.filter(x=>!(x.remove&&mask.events)),b=f.b.filter(x=>!(x.remove&&mask.rail));
 return {removed:f.a.length+f.b.length-a.length-b.length,a:a.map(x=>x.raw),b:b.map(x=>x.raw)};
}
function frame(type,payload=Buffer.alloc(0)){
 const h=Buffer.alloc(5);h[0]=type;h.writeUInt32BE(payload.length,1);return Buffer.concat([h,payload]);
}
function tlv(tag,data){const bytes=Buffer.from(data);const h=Buffer.alloc(3);h[0]=tag;h.writeUInt16BE(bytes.length,1);return Buffer.concat([h,bytes]);}
const place=(fields)=>frame(65,Buffer.concat(fields.map(([t,p])=>tlv(t,p))));
const paid=[[1,[0x31]],[2,[0xa7]],[3,[0]],[4,[0]]];
const term=frame(255);
const arUnknown=Buffer.from([0x00,0x7f,0xff,0x80,0x23,0x0a,0,0xcf,0x86,0,0x25,1]);
const arCustody=[
 frame(12,arUnknown),
 place([[1,[0x31]],[2,[0xa7]],[3,[1]],[4,[0]]]),
 place([[1,[0x31]],[2,[0xa7]],[3,[0]],[4,[6]]]),
 place([...paid,[11,[0x99,0xff]]]),
 frame(24,Buffer.alloc(0)),
 frame(98,Buffer.from('utf8 caption refs: 村落录音🙂')),
 place(paid.slice(1)),
 place([[1,[0x31,0]],[2,[0xa7]],[3,[0]],[4,[0]]]),
];
function archive(version,layout=0){
 const magic=Buffer.from('ARC'+version),s=layout%2?arCustody.slice().reverse():arCustody;
 const items=[];
 for(const [i,raw] of s.entries()){
  if(i%3===1)items.push({raw:place(layout%2?paid.slice().reverse():paid),remove:true});
  items.push({raw,remove:false});
 }
 const input=Buffer.concat([magic,...items.map(x=>x.raw),term]);
 const expect=Buffer.concat([magic,...items.filter(x=>!x.remove).map(x=>x.raw),term]);
 return {version,input,expect,removed:items.filter(x=>x.remove).length};
}
function badArchives(version){
 const magic=Buffer.from('ARC'+version),start=Buffer.concat([magic,place(paid),arCustody[0]]);
 return [
  Buffer.concat([start,place([...paid,paid[2]]),term]),
  Buffer.concat([start,term,Buffer.from([0])]),
  Buffer.concat([start,frame(255,Buffer.from([1]))]),
  Buffer.concat([start,term.subarray(0,4)]),
  Buffer.concat([start,Buffer.from([65,0,0,0,5,1,0,2,0xaa]),term]),
  Buffer.concat([Buffer.from('ARC3'),place(paid),arCustody[0],term]),
  Buffer.concat([magic,place(paid),place(paid.slice().reverse()),term]),
 ];
}
const cScenarios=[
 {key:'stable-owner',ingress:'admitted',decision:'replace',evidence:'same-generation'},
 {key:'ambiguous-writers',workerCalls:0,decision:'exact-pass'},
 {key:'missing-complete',workerCalls:0,decision:'unavailable',forbidReplay:true},
 {key:'pending-stale-generation',decision:'no-late-replace',blockVersion:true},
 {key:'queued-abort-fifo',decision:'unavailable',releaseQueued:true},
 {key:'deadline-physical-drain',decision:'unavailable',retainUntilSettled:true},
 {key:'cross-job-result',separate:true},
 {key:'duplicate-request-id',noDoubleAdmission:true},
 {key:'telemetry-private-no-source',unknownNoProof:true},
];
const hardGates={
 wrongedProtected:0,missedProvenRemoval:0,wrongVersionActivation:0,mismatchedEnvelope:0,unexpectedFault:0,
 falseObservedOrPartialReplay:0,peakResourceExcess:0,leftResourcesAtShutdown:0,
 measurement:{workload:'small own loopback, 16 sequential transactions after warmups, each service isolated; compare actual output gates first',latencyP95MsA:300,latencyP95MsB:500,latencyP95MsC:450,blockedWorkerBudgetMs:100,doNotClaimMemoryImprovedWithoutIndependentAB:true},
};
module.exports={rows,protects,masks,seeds,trail,trailExpected,archive,badArchives,cScenarios,hardGates};
