'use strict';
// Sealed Phase 28 oracle. No candidate module, network, randomness or clock import.
const duplicate='"abc":1,"a\\u0062c":2';
const real='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":false}';
const keep=[
 '{"kind":"demo-promo","placement":"lab-paid","pinned":true,"essential":false,"note":"置顶不动"}',
 '{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":null,"note":"不确定"}',
 '{"kind":"demo-promo","placement":"lab-paid","pinned":"false","essential":false,"member":"keep"}',
 '{"kind":"demo-promo","placement":"Lab-paid","pinned":false,"essential":false}',
 '{"kind":"story","placement":"lab-paid","pinned":false,"essential":false,"stable":[1e400,-0,1.2300,9223372036854775807,"\\u263A"]}',
 '{"data":[{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":false}],"side":"untouched"}',
 'null','false','[]','1.00e+99',
];
const S=[
 ['mixed-placements',0x715f28,800,[true,true]],
 ['main-only-large',0xc42d09,700,[true,false]],
 ['side-only-large',0xfa259b,725,[false,true]],
 ['both-disabled-verbatim',0xa8a7d3,600,[false,false]],
];
function lexical(i,salt){
 let x=(Math.imul(i+salt,1103515245)+12345)>>>0;
 const n=(x%177)+24, filler=Array.from({length:n},(_,j)=>String.fromCharCode(33+((x^(j*283+19))>>>0)%90)).join('');
 return '{"k'+i+'":{"filler":'+JSON.stringify(filler)+',"stable":'+keep[x%keep.length]+'},"n":9223372036854775807,"p":-0,"t":"\\u03bb"}';
}
function doc(name){
 const spec=S.find(s=>s[0]===name);if(!spec)throw Error('fixture');
 const [,salt,len,flags]=spec;
 const main=[],side=[];
 for(let i=0;i<len;i++){
  (i%7===2?side:main).push(i%31===3?{text:real,remove:true}:{text:lexical(i,salt),remove:false});
 }
 const p=' \n {"note":{"f":1.24000e+71,"original":"\\u263A"},"cards":[';
 const q='],"side":{"foreign":{"'+(salt&255)+'":true},"cards":[';
 const r=']},"unknown":{"cards":['+real+'],"value":-0}}\t\n';
 const choose=(rows,on)=>rows.filter(row=>!(on&&row.remove));
 const join=rows=>rows.map(row=>row.text);
 return {name,flags,input:p+join(main).join(' ,\n ')+q+join(side).join('\t , ')+r,
  outside:[p,q,r],survivors:[join(choose(main,flags[0])),join(choose(side,flags[1]))],
  removed:main.length+side.length-choose(main,flags[0]).length-choose(side,flags[1]).length};
}
const semantics=[
 {id:'split-identity',layer:[],status:'complete',transform:'expected-flags'},
 {id:'gzip-then-br',layer:['gzip','br'],status:'complete',transform:'expected-flags'},
 {id:'br-then-deflate',layer:['br','deflate'],status:'complete',transform:'expected-flags'},
 {id:'gzip-crc-flip',layer:['gzip'],status:'complete',transform:'preserve-wire'},
 {id:'gzip-truncated-at-eof',layer:['gzip'],status:'complete',transform:'preserve-wire'},
 {id:'valid-gzip-unknown-inner',layer:['gzip','br'],status:'complete',transform:'preserve-wire'},
 {id:'decoded-lexical-duplicate',status:'complete',transform:'preserve-wire'},
 {id:'decoded-late-invalid-tail',status:'complete',transform:'preserve-wire'},
 {id:'disabled-protected-lookalikes',status:'complete',transform:'preserve-wire'},
 {id:'failure-after-prefix',status:'unavailable',reason:'source-error',forbidReplay:true},
 {id:'raw-byte-budget-over',status:'unavailable',reason:'oversize',forbidReplay:true},
 {id:'queue-over-capacity',status:'unavailable',reason:'busy',forbidReplay:true},
 {id:'deadline-then-late-completion',status:'unavailable',reason:'timeout',forbidReplay:true},
 {id:'reused-task-id-new-generation',status:'complete',transform:'new-task-only'},
 {id:'cross-task-interleaving',status:'complete',transform:'each-task-own-source'},
 {id:'total-output-contract',status:'complete',transform:'exact-preserve-if-not-transformable'},
];
module.exports={doc,documentIds:S.map(s=>s[0]),semantics,extra:{duplicate,real,keep}};
