const fs=require('fs'),vm=require('vm'),assert=require('assert'),p='/tmp/wbmerge/';
const profiles=['weibo-profile-compat-v202612271002.js','weibo-profile-compat-v202612271135.js'],comments=['weibo-comments-purchase-followup-v202612222150.js','weibo-comments-purchase-followup-v202612271135.js'];
const argsAll={weibo_profile_promo:true,weibo_profile_circled:true,weibo_profile_more:true,weibo_profile_ai_companion:true,weibo_profile_star_baby:true,weibo_profile_campaign:true,weibo_iron_fan:true,weibo_block_tip:true,weibo_reply_ad:true,weibo_robot_summary:true,weibo_author_purchase_comment:true,weibo_detail_related_comments:true};
const argsDefault={...argsAll,weibo_profile_promo:false,weibo_profile_circled:false};
function runtime(file,url,body,args){let count=0,o;const src=fs.readFileSync(p+file,'utf8');vm.runInNewContext(src,{$request:{url},$response:{status:200,body},$argument:args,$persistentStore:{read:()=>null},$done:x=>{count++;o=x;}},{timeout:4000});assert.equal(count,1);return Object.hasOwn(o,'body')?o.body:body;}
const real=JSON.parse(fs.readFileSync(p+'script-fixtures.json'));
let runs=0,changed=0;
for(const f of real){let [old,newer]=f.url.includes('/profile/me')?profiles:comments;for(const args of [argsAll,argsDefault]) {const oldout=runtime(old,f.url,f.body,args);if(oldout!==f.body)changed++;for(const flag of [true,false]){const next=runtime(newer,f.url,f.body,{...args,test_weibo_wbox_combined:flag});assert.equal(next,oldout,JSON.stringify([f.n,f.i,flag]));runs++;}}}
const helper=require(p+profiles[1]).wb4Filter,helper2=require(p+comments[1]).wb4Filter,defs=JSON.parse(fs.readFileSync(p+'defs.json'));
let positive=0,negative=0;
for(const d of defs){for(const page of d.pages){const scheme='sinaweibo://wbox?id='+d.id+'&page='+page;const card={category:'wboxcard',data:{card_type:236,wboxScheme:scheme}};
const raw='{"id":9007199254740993,"items":['+JSON.stringify(card)+',{"category":"feed","data":{"item_category":"status","text":"normal"}}]}';
for(const h of [helper,helper2]) {let o=h(raw,true);assert(o.includes('9007199254740993'));assert.equal(JSON.parse(o).items.length,1);assert.equal(h(raw,false),raw);assert.equal(h(o,true),o);positive++;}
for(const bad of [{category:'feed',data:{item_category:'status',scheme}},{category:'wboxcard',data:{scheme:scheme+'&id=other'}},{category:'wboxcard',data:{scheme:scheme+'&page=other'}},{category:'wboxcard',data:{scheme:'https://weibo.cn/wbox?id='+d.id+'&page='+page}},{category:'comment',data:{scheme}},{category:'wboxcard',data:{text:scheme}}]){let s=JSON.stringify({items:[bad]});assert.equal(helper(s,true),s);assert.equal(helper2(s,true),s);negative+=2;}
for(const [fn,url] of [[profiles[1],'https://api.weibo.cn/2/profile/me?x=1'],[comments[1],'https://api.weibo.cn/2/statuses/container_detail_comment?x=1']]){const body=JSON.stringify({items:[card]});let result=runtime(fn,url,body,{...argsDefault,test_weibo_wbox_combined:true});assert.equal(JSON.parse(result).items.length,0);positive++;}
}}
console.log('script runtime real cases',runs,'baseline actual modified variants',changed,'synthetic positive',positive,'protected',negative);
