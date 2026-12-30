const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const old=fs.readFileSync('gamersky-feed-v202612281721.js','utf8'),newer=fs.readFileSync('gamersky-feed-candidate.js','utf8');
const har=JSON.parse(fs.readFileSync(fs.readdirSync('library-har').filter(s=>s.startsWith('1498')).map(s=>'library-har/'+s)[0],'utf8'));
const entry=har.log.entries[21];const decode=c=>c.encoding==='base64'?Buffer.from(c.text,'base64').toString('utf8'):c.text;
const data=JSON.parse(decode(entry.response.content)),req=JSON.parse(decode(entry.request.postData)),url=entry.request.url;
function run(code,d,r,a,u=url){let output;vm.runInNewContext(code,{$argument:a,$request:{url:u,body:JSON.stringify(r)},$response:{body:JSON.stringify(d)},$done:o=>output=o});assert(output);return output.body?JSON.parse(output.body):d}
let checks=0;function eq(a,b){assert.deepEqual(a,b);checks++}
const cp=x=>JSON.parse(JSON.stringify(x));
const c=data.listElements[0],p=data.listElements[1],s=data.listElements[2],rest=data.listElements.slice(3);
for(let i=0;i<4;i++){
 const a={game_library_carousel:!!(i&1),game_library_secondary_shortcuts:!!(i&2)};
 const expected={...data,listElements:data.listElements.filter((x,j)=>!(j===0&&a.game_library_carousel)&&!(j===2&&a.game_library_secondary_shortcuts))};
 eq(run(newer,data,req,a),expected);eq(run(newer,data,req,a),run(old,data,req,a));
 let shifted=cp(data);shifted.listElements=[p,...rest,{...s,title:'renamed'},{...c,title:'renamed'},c];
 eq(run(newer,shifted,req,a).listElements,shifted.listElements.filter(x=>!(x.type===c.type&&a.game_library_carousel)&&!(x.type===s.type&&a.game_library_secondary_shortcuts)));
 let headerless=cp(data);headerless.listElements=[p,...rest.filter(x=>x.type!=='biaoTiLan'),s,c];
 eq(run(newer,headerless,req,a).listElements,headerless.listElements.filter(x=>!(x.type===c.type&&a.game_library_carousel)&&!(x.type===s.type&&a.game_library_secondary_shortcuts)));
}
const on={game_library_carousel:true,game_library_secondary_shortcuts:true};
const wrong=[{...c,id:9},{...c,childElements:[{}]},{...s,type:'anNiuZu_HengXiang_ShangTuXiaWen'},{...s,buttonInfes:[{}]},null,{type:'huanDeng_Ai'}];
let d={...data,listElements:[...wrong,p,...rest,c,s]};
eq(run(newer,d,req,on).listElements,[...wrong,p,...rest]);
eq(run(newer,data,{...req,listName:'其他'},on),data);
eq(run(newer,{...data,pageIndex:1},req,on),{...data,pageIndex:1});
eq(run(newer,data,req,on,'https://router5.gamersky.com/@/unrelated'),data);
eq(run(newer,run(newer,data,req,on),req,on),run(newer,data,req,on));
const hist=JSON.parse(fs.readFileSync('1537.har','utf8'));let legacy=0;
for(const e of hist.log.entries){
 if(!e.request.url.includes('/@/lists/getListElements/')&&!e.request.url.includes('/@/postPage/index/'))continue;
 if(!e.response._loonOriginal)continue;
 const raw=JSON.parse(decode(e.response._loonOriginal.content));
 let r;try{r=JSON.parse(decode(e.request.postData))}catch{r={}};
 for(let i=0;i<32;i++){
  const a={related:!!(i&1),hot:!!(i&2),ads:!!(i&4),headline_carousel:!!(i&8),game_shortcuts:!!(i&16),game_library_carousel:true,game_library_secondary_shortcuts:true,gamecard:true,banner:true,buy:true,collection:true,qq:true};
  eq(run(newer,raw,r,a,e.request.url),run(old,raw,r,a,e.request.url));legacy++;
 }
}
console.log(JSON.stringify({checks,legacy,real_source:'1498 17:18; existing original returned 25, new 23',original_targets:2,normal_preserved:23,legacy_source:'1537 22:11:44'}));
