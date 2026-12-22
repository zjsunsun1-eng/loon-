'use strict';
const t=require('node:test'),a=require('node:assert/strict'),{it,game}=require('./adapters.cjs'),{editList}=require('../data/data-policy.cjs');
t('IT display requires type and badge; editorial/unknown stay exact',()=>{
 const src='{ "data":{"list":[{"feedType":10000,"feedContent":{"smallTags":[{"text":"广告"}]}},{"feedType":10000,"feedContent":{"smallTags":[{"text":"广告"},{"text":"置顶"}]}},{"feedType":"10000","feedContent":{"smallTags":[{"text":"广告"}]}}]}}';
 const result=editList(src,it.items,it.isPromo);
 a.equal(result.removed,1);a.equal(JSON.parse(result.body).data.list.length,2);
});
t('Gamersky two known markers must align; unrelated types, truthy string and null stay',()=>{
 const src='{"listElements":[{"adCategory":"xinXiLiuHengFuAd","type":"hengFu"},{"adCategory":"xinXiLiuHengFuAd","type":"ordinary"},{"adCategory":"0","type":"hengFu"},null]}';
 const r=editList(src,game.items,game.isPromo);
 a.equal(r.removed,1);a.deepEqual(JSON.parse(r.body).listElements.map(x=>x?.type??null),['ordinary','hengFu',null]);
});
