'use strict';
// LAB-only adapters derived from already-owned, readable display-feed samples.
// No live I/O or routing changes. Other app APIs are not read by the runner.
const itRoute=u=>/^https:\/\/napi\.ithome\.com\/api\/topmenu\/getfeeds(?:\?|$)/i.test(u);
const gameRoute=u=>/^https?:\/\/router[0-9]*\.gamersky\.com\/@\/lists\/getListElements\//i.test(u);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const has=(row,k)=>obj(row)&&Object.hasOwn(row,k);
function itPositive(row){
 const c=row?.feedContent, tags=c?.smallTags;
 if(!has(row,'feedType')||row.feedType!==10000||!has(row,'feedContent')||!has(c,'smallTags')||!Array.isArray(tags))return false;
 if(tags.some(t=>!obj(t)||typeof t.text!=='string'||['置顶','推荐'].includes(t.text)))return false;
 return tags.some(t=>t.text==='广告');
}
function gamePositive(row){
 return has(row,'type')&&has(row,'adCategory')&&row.type==='hengFu'&&row.adCategory==='xinXiLiuHengFuAd';
}
const it=Object.freeze({key:'it',method:'GET',acceptRoute:itRoute,items:['data','list'],isPromo:itPositive});
const game=Object.freeze({key:'gamersky',method:'POST',acceptRoute:gameRoute,items:['listElements'],isPromo:gamePositive});
module.exports={it,game};
