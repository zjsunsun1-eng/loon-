;(() => {
 const T=[];
 function test(n, f){ if(!f()) throw Error('fail '+n); T.push(n); }
 const req={method:'GET',url:'https://bbs.mobileapi.hupu.com/3/8.9.0/bbsallapi/recommend/v2/getRecommendList?x=1'};
 function enc(s){
  var a=[];for(var i=0;i<s.length;i++){var c=s.codePointAt(i);
   if(c<128)a.push(c);else if(c<2048)a.push(192|(c>>6),128|(c&63));
   else if(c<65536)a.push(224|(c>>12),128|(c>>6&63),128|(c&63));
   else {a.push(240|(c>>18),128|(c>>12&63),128|(c>>6&63),128|(c&63));i++;}
  }return new Uint8Array(a);
 }
 function eq(a,s){const b=enc(s);return !!a&&a.length===b.length&&b.every((x,i)=>x===a[i]);}
 const yes={recommend_lab_r3:true},probe={recommend_probe_r3:true};
 const promo='{"ad_type":"2000032","is_ad":1,"position":"32"}';
 const unknown='{"ad_type":"2000052","is_ad":1,"position":"52","extra":false}';
 const promo2=promo.replace(/32/g,'62');
 const normal='{"ad_type":"2000042","is_ad":0,"position":"42"}';
 function doc(rows){return ' { "result":{"ad_page_id":"bbs.recommend","data":[{"id":90071992547409931235,"title":"常规🏀\\u0041"}],"ad_flow": [ '+rows+' ], "ad_poster":{"is_ad":1},"ad_inside_pop":{"is_ad":1},"page":{"x":1.20e+99,"y":-0}} } ';}
 function res(s,h,p){var b=typeof s==='string'?enc(s):s;return {body:b,status:200,headers:h||{'Content-Type':'application/json','Content-Length':String(b.length)},...p};}
 const B=doc([promo,unknown,normal].join(',  '));
 const E=doc([unknown,normal].join(',  '));
 const edit=(s=B,h=null,a=yes,r=req,p)=>HupuRecommendLab.edit(r,res(s,h,p),a);
 test('identity exact bytes',()=>eq(edit(),E));
 test('all seven explicit placements preserves nonempty normal data and metadata',()=>eq(edit(doc([3,4,5,6,7,8,9].map(n=>promo.replace(/32/g,n+'2')).join(','))),doc('')));
 test('tail and interior gap exact',()=>eq(edit(doc(unknown+' , '+normal+'  ,  '+promo)),doc(unknown+' , '+normal))&&eq(edit(doc(promo+' , '+unknown+'  , '+promo2+'  , '+normal)),doc(unknown+'  , '+normal)));
 test('schema and normal data anchored',()=>['[]','[null]','[{}]','[1]','{}'].every(x=>edit(B.replace('[{"id":90071992547409931235,"title":"常规🏀\\u0041"}]',x))===null)&&edit(B.replace('bbs.recommend','other'))===null);
 test('unknown or rounded is_ad not selected',()=>[unknown,normal,promo.replace(':1,',':1.0000000000000000001,'),promo.replace(':1,',':"1",'),promo.replace(':1,',':1e0,'),promo.replace('"position":"32"','"position":"42"'),promo.replace(/32/g,'32\\n')].every(x=>edit(doc(x))===null));
 test('strict duplicate, reserved keys, bad UTF8, malformed',()=>[B.replace('"position":"32"','"position":"32","positi\\u006fn":"32"'),B.replace('"page":','"constructor":'),B.replace('常规','\\uD800'),B.slice(0,-4),B.replace(promo,promo+',')].every(x=>edit(x)===null)&&edit(new Uint8Array([123,34,0xc0,0x80,34,58,49,125]))===null);
 test('status method URL and Boolean exact',()=>[{}, {recommend_lab_r3:false},{recommend_lab_r3:'true'},Object.create(yes)].every(x=>edit(B,null,x)===null)&&edit(B,null,yes,{...req,method:'POST'})===null&&edit(B,null,yes,req,{status:206})===null&&['#a','/extra','\n','?a=\x00','?a=\x1b','?a=\x7f'].every(x=>edit(B,null,yes,{...req,url:req.url.split('?')[0]+x})===null));
 test('seven other envelopes no-op',()=>[['content-type','application/json; charset=gbk'],['CONTENT-LENGTH','999'],['Connection','content-type'],['Vary','*'],['ETag','W/"x"'],['Content-Range','bytes 0-1/3'],['content-digest','opaque']].every(x=>edit(B,{...res(B).headers,[x[0]]:x[1]})===null));
 test('conflicting duplicate position now fails closed',()=>edit(doc(promo+','+promo))===null&&edit(doc(promo+','+unknown.replace(/52/g,'32')))===null);
 test('conditional and no-transform validators pass unchanged',()=>edit(B,{...res(B).headers,'Cache-Control':'public, NO-TRANSFORM'})===null&&edit(B,{...res(B).headers,'Last-Modified':'example'})===null&&edit(B,{...res(B).headers,'Set-Cookie':'opaque'})===null&&edit(B,null,yes,{...req,headers:{'If-None-Match':'synthetic'}})===null&&edit(B,null,yes,{...req,headers:{'Cache-Control':'no-transform'}})===null);
 const gzip={'Content-Type':'application/json','Content-Encoding':'gzip'};
 test('gzip decoded exact matches modeled capture metadata',()=>eq(edit(B,gzip),E)&&edit(B,{...gzip,'Content-Length':String(enc(B).length)})===null);
 test('raw gzip and invalid/json-undocumented encoding no-op',()=>edit(new Uint8Array([31,139,8,0]),gzip)===null&&edit('not json',gzip)===null&&edit(B,{'Content-Type':'application/json','Content-Encoding':'br'})===null);
 test('over-limit, complete headerless-length identity, nonbinary, request Range',()=>edit(' '.repeat(262145)+B)===null&&eq(edit(B,{'Content-Type':'application/json'}),E)&&edit(B,null,yes,req,{body:B})===null&&edit(B,null,yes,{...req,headers:{rAnGe:'bytes=0-99'}})===null);
 test('probe taxonomy and no raw content output',()=>{const r=HupuRecommendLab.probe(req,res(B,gzip),probe);return r.coding==='gzip'&&r.representation==='valid-json'&&r.knownPage&&!r.contentLengthPresent&&!r.contentLengthMatches&&HupuRecommendLab.probe(req,res(new Uint8Array([31,139]),gzip),probe).representation==='gzip-magic'&&!JSON.stringify(r).includes('hupu');});
 return JSON.stringify(T);
})()
