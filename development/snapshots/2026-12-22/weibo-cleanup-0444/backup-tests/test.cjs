/* Synthetic regression only; no private capture. */
const assert=require('assert/strict');
const current=require('./weibo-comments-compat.js').transform;
const root='https://api.weibo.cn/2/statuses/container_detail_comment?test=1',sub='https://api.weibo.cn/2/comments/build_comments?test=1';
const tip={category:'detail',type:'comment_header_tip',data:{tip_type:0,tip_biz_type:0,tip_msg:'30天内，博主已拉黑多于30名恶意评论用户，请谨慎评论'}};
const ad={item_category:'trend',type:1,commentAdType:1,data:{item_category:'status',is_ad:1,ad_from_comment:true}};
const ordinary={type:'comment',data:{text:tip.data.tip_msg}};
const negAd={...ad,data:{...ad.data,is_ad:0}};
const b=JSON.stringify({items:[ordinary,tip, {...tip,data:{...tip.data,tip_type:3}}],max_id:"123"});
assert.deepEqual(JSON.parse(current(root,200,b,false,true,false)).items,[ordinary,{...tip,data:{...tip.data,tip_msg:""}},{...tip,data:{...tip.data,tip_type:3}}]);
const bb='{"datas":['+JSON.stringify(ad)+','+JSON.stringify(negAd)+',{"data":{"id":9223372036854775807,"text":"广告"}}],"max_id":9223372036854775807}';
assert.equal(current(sub,200,bb,false,false,true),'{"datas":['+JSON.stringify(negAd)+',{"data":{"id":9223372036854775807,"text":"广告"}}],"max_id":9223372036854775807}');
for(const [u,s,x] of [[root,500,b],[sub,404,bb],['https://other.example/2/comments/build_comments',200,bb],[root,200,'bad'],[sub,200,'{}'],[sub,200,'{"datas":[],"__loon_exact_decimal_v1__":123}']])assert.equal(current(u,s,x,true,true,true),x);

console.log('Text-only synthetic safeguards PASS');
