'use strict';
const {route}=require('./candidate.js');
// Synthetic fault specimen; not a plugin or production source.
function transform(req,body,o){
 if(!req.url.includes('/api/v4/')||req.status!==200)return body;
 const d=JSON.parse(body), data=d.data;
 const list=cards=>{
  let x=o.hideAds?cards.filter(c=>!c.adMeta):cards;
  if(o.compact)x=x.map(c=>({...c,layout:'compact'}));
  return x;
 };
 if(data.cards)data.cards=list(data.cards);
 if(data.sections)for(const s of data.sections)s.cards=list(s.cards);
 return JSON.stringify(d);
}
function diagnose(es){
 const conflict=es.some(e=>e.bodyRewrite)&&!es.some(e=>e.scripts?.length);
 return es.map(({id})=>({id,result:conflict?'body-rewrite-conflict':'ok'}));
}
module.exports={route,transform,diagnose};
