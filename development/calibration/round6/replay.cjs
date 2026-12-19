'use strict';
const x=require('./fixtures.json');
function one(c,M){
 const req={...x.detail};
 if(c.kind==='wrong-host')req.url=req.url.replace('feed.example.invalid','other.example.invalid');
 if(c.kind==='304')req.status=304;
 const material=j({data:{sections:[{cards:[x.ad,x.news,x.rec],cursor:'next'}]}});
 const rebuilt=j({data:{sections:[{cards:[x.ad,x.news,x.rec],cursor:'next'}]},rebuilt:true});
 const active=c.hideAds||c.compact;
 const bodyRewrite=c.kind==='rewrite';
 const runScript=req.status===200&&c.mitm===true&&active&&!bodyRewrite&&M.route(req);
 const afterCandidate=runScript?M.transform(req,c.kind==='rebuild-first'?rebuilt:material,c):material;
 const end=c.kind==='rebuild'?rebuilt:afterCandidate;
 const has=b=>JSON.parse(b).data.sections[0].cards.some(n=>n.id==='ad');
 const event={...req,...c,scripts:runScript?['candidate']:[],bodyRewrite,
   paired:c.paired!==false,candidateTarget:has(afterCandidate),finalTarget:has(end),rebuildAfter:c.kind==='rebuild'};
 return {afterCandidate,end,event};
}
const j=JSON.stringify;
module.exports={one};
if(require.main===module){
 const M=require('./candidate.js');
 console.log(JSON.stringify(M.diagnose(x.scenarios.map(c=>one(c,M).event)),null,2));
}
