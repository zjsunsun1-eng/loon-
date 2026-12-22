'use strict';
const X=require('./guard.cjs'), fs=require('node:fs'), assert=require('node:assert/strict'), spawnSync=require('node:child_process').spawnSync;
const plugin=fs.readFileSync('gamersky.plugin','utf8');
const target=plugin.split(/\r?\n/).filter(l=>l.startsWith('response if ${post_ad} == true')&&l.includes('getAdInPostPage'));
if(target.length!==1)throw Error('frozen native rule ambiguity');
const nativeExpr=target[0].match(/response\.json\.jq\(`([\s\S]*)`\)$/)?.[1];
if(!nativeExpr)throw Error('frozen native rule missing');
function native(body){
 const t=spawnSync('jq',['-c',nativeExpr],{input:body,encoding:'utf8',timeout:5000,maxBuffer:8*1024*1024});
 if(t.status!==0)throw Error('native jq failed');
 const before=JSON.parse(body),after=JSON.parse(t.stdout);
 if(obj(before)){
  for(const k of ['bottomAdInfo','relatedAdInfo'])if(Object.hasOwn(before,k))before[k]=null;
 }
 assert.deepEqual(before,after);
 return after;
}
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function rawBody(o){
  const c=o?.content;if(typeof c?.text!=='string'||c.text.length>4000000)return null;
  if(c.encoding==null)return c.text;
  if(c.encoding==='base64')return Buffer.from(c.text,'base64').toString('utf8');
  return null;
}
function reqBody(e){
  for(const p of [e?.request?._loonOriginal?.postData,e?.request?.postData]){
    if(typeof p?.text!=='string'||p.text.length>40000)continue;
    if(p.encoding==null)return p.text;
    if(p.encoding==='base64'&&/^[A-Za-z0-9+/]*={0,2}$/.test(p.text)){
      try {return new TextDecoder("utf-8",{fatal:true}).decode(Buffer.from(p.text,"base64"));} catch {}
    }
  }
  return undefined;
}
function checkFile(f){
  const raw=fs.readFileSync(f),entries=JSON.parse(raw).log.entries;
  const c={exchanges:entries.length,list:0,article:0,original:0,captured:0,checks:0,unchangedCommentChecks:0,articleAuthorChecks:0,articleCommentChecks:0,originalWithImage:0,originalWithNativeVideo:0,articleBodiesChangedWithAllOn:0,feedAdsByFrozenShape:0,ordinaryFeedRowsProvedRetained:0,related:0,feed:0,unusable:0,nativeChecks:0,nativeOriginal:0,nativeFallback:0,nativeKnownNonNullFields:0};
  for(const e of entries){
    if(e?.response?.status!==200)continue;
    const fam=X.family(e?.request?.url);
    const nativeRoute=typeof e?.request?.url==='string'&&/^https?:\/\/router[0-9]*\.gamersky\.com\/@\/adSystem\/ad\/getAdInPostPage(?:[\/?]|$)/i.test(e.request.url);
    if(!fam&&!nativeRoute)continue;
    const orig=rawBody(e.response._loonOriginal);const fallback=rawBody(e.response);
    const body=orig??fallback;if(body==null){c.unusable++;continue;}
    if(nativeRoute){
      const b=JSON.parse(body);native(body);c.nativeChecks++;c[orig===null?'nativeFallback':'nativeOriginal']++;
      c.nativeKnownNonNullFields+=['bottomAdInfo','relatedAdInfo'].filter(k=>obj(b)&&Object.hasOwn(b,k)&&b[k]!=null).length;
      continue;
    }
    let input;
    try {input=JSON.parse(body);} catch {c.unusable++;continue;}
    if(!obj(input)){c.unusable++;continue;}
    c[orig!==null?'original':'captured']++;c[fam==='list'?'list':'article']++;
    const req=reqBody(e),q={url:e.request.url,body,req,status:e.response.status};
    let meta;
    try {meta=JSON.parse(req??'');}catch{}
    if(fam==='list'&&meta?.listName==='相关内容列表')c.related++;
    const commentGuard=fam==='list'&&(Boolean(input.commentSetting)||meta?.listName==='评论列表');
    const regularFeed=fam==='list'&&/^\d+_头条列表$/.test(meta?.listName??'')&&!commentGuard&&Array.isArray(input.listElements);
    if(regularFeed){
      c.feed++;
      c.feedAdsByFrozenShape+=input.listElements.filter(x=>obj(x)&&Object.hasOwn(x,'adCategory')&&x.adCategory!=null&&x.adCategory!=='').length;
    }
    if(fam==='post'){
      const html=input.post?.contentInHtml;
      if(orig!==null&&typeof html==='string'&&/<img\b/i.test(html))c.originalWithImage++;
      if(orig!==null&&typeof html==='string'&&/<video\b/i.test(html))c.originalWithNativeVideo++;
    }
    const aa=fam==='list'?X.listKeys:X.postKeys;
    for(let k=0;k<(1<<aa.length);k++){
      const opts=X.args(aa,k),b=X.run(X.base,q,opts),a=X.run(X.next,q,opts);
      assert.equal(a,b);c.checks++;
      if(commentGuard){assert.equal(a,body);c.unchangedCommentChecks++;}
      if(fam==='post'){
        const o=JSON.parse(a);
        if(obj(input.post)&&obj(o.post)){
          const {gameInfo,widgetsName,contentInHtml,...source}=input.post;
          const {gameInfo:g,widgetsName:w,contentInHtml:h,...remaining}=o.post;
          assert.deepEqual(remaining,source);
          if(Object.keys(source).some(k=>/author|user/.test(k.toLowerCase())))c.articleAuthorChecks++;
          if(Object.keys(source).some(k=>/comment/.test(k.toLowerCase())))c.articleCommentChecks++;
          if(k===31&&contentInHtml!==h)c.articleBodiesChangedWithAllOn++;
        }
      }
      if(k===7&&regularFeed){
         const out=JSON.parse(a).listElements;
         const want=input.listElements.filter(x=>!obj(x)||
           (!(Object.hasOwn(x,'adCategory')&&x.adCategory!=null&&x.adCategory!=='')
            &&!(x.title==='近期热销推荐'||x.type==='biaoTiLan'&&x.title==='正在热销'||x.type==='game_topic_list'&&x.blockPosition===9)));
         assert.deepEqual(out,want.length?want:input.listElements);
         c.ordinaryFeedRowsProvedRetained+=want.length;
      }
    }
  }
  return c;
}
try {const a=process.argv.slice(2);if(!a.length)throw Error('no HAR');for(const f of a)console.log(JSON.stringify(checkFile(f)));}
catch {console.error('Gamersky isolated replay failed (private data withheld)');process.exitCode=1;}
