const assert=require("assert"), {transform}=require("./candidate.js");
const URL="https://api.weibo.cn/2/statuses/container_detail_comment";
const h={category:"group",type:"vertical",items:[{category:"card",data:{card_type:228,text:"相关评论 #Topic#",topic_struct:[]}},{category:"card",data:{card_type:143}}]};
const s={category:"detail",type:"comment",data:{item_category:"comment",is_comment_supp:1,ad_from_comment:true,text:"other"}};
const n={category:"detail",type:"comment",data:{item_category:"comment",text:"normal"}};
const raw=JSON.stringify({items:[n,h,s,s,n],config:{safe:true},moreInfo:{next:1}}).replace('"next":1','"next":9223372036854775807');
const run=(body,on=true,url=URL,status=200)=>transform(url,status,body,false,false,false,false,false,on);
const clean=run(raw);
assert.equal(clean,JSON.stringify({items:[n,n],config:{safe:true},moreInfo:{next:1}}).replace('"next":1','"next":9223372036854775807'));
assert.equal(run(raw,false),raw);
assert.equal(run(raw,true,URL,500),raw);
assert.equal(run(raw,true,URL+"x"),raw);
for(const a of [[n,h,n],[n,s,n],[n,{...h,items:[h.items[0]]},s],[n,h,{...s,data:{...s.data,is_comment_supp:false}}],[n,h,{...s,data:{...s.data,ad_from_comment:false}}]]){const b=JSON.stringify({items:a});assert.equal(run(b),b)}
assert.equal(run(clean),clean);
assert.equal(run("{bad"),"{bad");
console.log("11 related-comment groups passed; narrowed to actual 31 flags (1,true)");
