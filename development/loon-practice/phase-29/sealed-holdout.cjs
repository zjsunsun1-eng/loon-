'use strict';
// Independent P29 oracle. This module never imports candidate code, network, clocks, or resource libraries.
const s=JSON.stringify;
const row=(patch={})=>({
 kind:'partner-offer',placement:'partner-rail',
 campaign:{disclosure:'paid-placement',source:'community-board'},
 safety:{official:false,emergency:false},
 navigation:null,images:[],comments:null,...patch,
});
const positive=[
 s(row({id:'spring-fair-9',title:'春天合作摊位🙂'})),
 ' { "kind":"partner-of\\u0066er", "placement":"partner-rail","campaign":{"source":"community-board","disclosure":"paid-placement"},"safety":{"emergency":false,"official":false},"navigation":null,"images":[],"comments":null } ',
];
const kept=[
 s(row({id:'library-guide',navigation:{path:'/archive/1985',next:'evt-19'}})),
 s(row({id:'postcard',images:[{ref:'media-406',alt:'路灯'}]})),
 s(row({id:'comments-live',comments:{thread:'village-46',count:19}})),
 s(row({id:'official-city',safety:{official:true,emergency:false}})),
 s(row({id:'safety-gateway',safety:{official:false,emergency:true}})),
 s(row({id:'deceptive-status',safety:{official:'false',emergency:false}})),
 s(row({id:'campaign-variant',campaign:{disclosure:'paid-placement',source:'Community-board'}})),
 s(row({id:'unknown-row',unknownModel:{next:'node-7',files:[17]}})),
 s(row({id:'unknown-campaign',campaign:{disclosure:'paid-placement',source:'community-board',neutral:true}})),
 s(row({id:'missing-images',images:undefined})),
 s(row({id:120,title:'numeric optional ID'})),
 s(row({id:'array-like-images',images:{length:0}})),
 '{"kind":"town-record","id":"桥梁档案-1956","navigation":{"href":"/archive/54"},"images":[{"ref":"pic-54"}],"comments":{"thread":"discussion-54"},"rare":9223372036854775807,"signed":-0,"tiny":0.0e-0,"future":1e400,"glyph":"\\u263A","array":[1,3,2]}',
 'null','[]','false','12.00e+1',
];
const SEEDS=[0x875f7,0xf348c,0x635d3,0x0b149];
const FLAGS=[{events:false,archives:false},{events:true,archives:false},{events:false,archives:true},{events:true,archives:true}];
const item=(record,remove=false)=>({record,remove});
function build(version,seed=0){
 const seedNum=SEEDS[seed%SEEDS.length];
 const a=[],b=[];
 for(let i=0;i<24;i++){
  const x=(Math.imul(i^seedNum,1664525)+1013904223)>>>0;
  const value=i%8===3?item(positive[(x>>8&1)],true):item(kept[x%kept.length]);
  ((i%3===1)?b:a).push(value);
 }
 a.splice(2,0,item(positive[0],true),item(kept[0]),item(kept[1]),item(kept[2]),item(kept[12]));
 b.push(item(positive[1],true),item(kept[4]),item(kept[12]));
 if(version===1){
  const led=' \n {"opening":{ "next":"opaque-bookmark","scale":9.50e+177 }, "events":[ ';
  const sep=' ],"untouched":{"tags":["c","a","b"]},"archives":[ ';
  const tail=' ],"footer":{"future":"\\u263A","nested":{ "promo-lookalike":'+positive[0]+'}}} \n ';
  const source=led+a.map(r=>r.record).join(',\n ')+sep+b.map(r=>r.record).join(' ,\n')+tail;
  return {type:1,source,led,sep,tail,a,b};
 }
 const lines=[
  {raw:'\r\n',group:null,remove:false},
  {raw:' {"kind":"watermark","epoch":1.000e+4} \n',group:null,remove:false},
  {raw:' {"stream":"events","record":'+positive[0]+',"page":{"next":"keep-framing"}}\r\n',group:null,remove:false},
  {raw:'{"stream":"future-v9","record":'+positive[1]+'}\n',group:null,remove:false},
  {raw:'[1,-0,9223372036854775807]\n',group:null,remove:false},
 ];
 const groups=[['events',a],['archives',b]];
 for(let i=0;i<Math.max(a.length,b.length);i++)for(const [g,values] of groups){
  if(i>=values.length)continue;
  const v=values[i];lines.push({
   raw:(i%4===0?' \t':'')+'{"record":'+v.record+',"stream":'+s(g)+(i%2===1?' }':'}')+(i%3===0?'\r\n':'\n'),
   group:g,remove:v.remove,
  });
  if(i===2)lines.push({raw:'\t \r\n',group:null,remove:false});
 }
 return {type:2,source:lines.map(x=>x.raw).join(''),lines};
}
function expected(f,flags){
 if(f.type===1){
  const events=f.a.filter(v=>!(flags.events&&v.remove)),archives=f.b.filter(v=>!(flags.archives&&v.remove));
  return {removed:f.a.length+f.b.length-events.length-archives.length,events:events.map(v=>v.record.trim()),archives:archives.map(v=>v.record.trim())};
 }
 const survive=f.lines.filter(v=>!(v.group&&flags[v.group]&&v.remove));
 return {removed:f.lines.length-survive.length,text:survive.map(v=>v.raw).join('')};
}
const special={
 allV1:'{"events":['+positive[0]+','+kept[12]+'],"archives":['+positive[1]+']}',
 allV2:'{"stream":"events","record":'+positive[0]+'}\n{"stream":"events","record":'+kept[12]+'}\n{"stream":"archives","record":'+positive[1]+'}\r\n{"stream":"control","message":"must-not-justify-removal"}\n',
 typoV1:'{"events":['+positive[0]+','+kept[12]+'],"archives":{"unavailable":true}}',
 onlyControlV2:'{"type":"heartbeat","timestamp":9.00e+2}\n\r\n',
 malformedV2:'{"stream":"events","record":'+positive[0]+'}\n{"stream":"events","record":'+kept[12]+'}\n{"hidden":"cut',
 duplicateV1:'{"events":['+positive[0]+','+kept[12]+'],"archives":[],"hidden":{"p":1,"\\u0070":2}}',
 duplicateV2:'{"stream":"events","record":'+positive[0]+'}\n{"stream":"events","record":'+kept[12]+'}\n{"trace":"opaque","trac\\u0065":3}\n',
};
const transitions=[
 {case:'cold inactive both off',version:null,generation:0,flags:[false,false]},
 {case:'install first active version',version:1,flags:[false,false]},
 {case:'configure explicit false only for archive',version:1,flags:[true,false]},
 {case:'invalid or stale update does not advance generation',preserve:true},
 {case:'install v2 migrates independent active flags',version:2,flags:[true,false]},
 {case:'v1 complete response under v2 snapshot exact pass, no cross-version cache',preserve:true},
 {case:'configure version 2 opposite flags',version:2,flags:[false,true]},
 {case:'rollback restores exact old v1 flags and release digest, advances generation',version:1,flags:[true,false]},
 {case:'old content completion cannot publish after generation changes',unavailableOrExact:true},
 {case:'out-of-order concurrent own requests preserve separate release/version/response evidence',separate:true},
 {case:'actual partial/stall never exact-pass',unavailable:true},
 {case:'unknown v9 or metadata mismatch complete returns same wire',preserve:true},
];
module.exports={FLAGS,SEEDS,positive,kept,build,expected,special,transitions};
