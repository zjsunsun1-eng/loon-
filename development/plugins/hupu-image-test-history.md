# 虎扑图片布局独立试验 · 历史源码

2026-12-11。Vercel 历史部署列表实际返回5个记录，旧聊天记载六轮方案；不能强行将每个部署与每轮试验一一对应。GitHub 另存 V2。以源码实际标注、部署 ID、HAR 和用户反馈为准。失败方案仅归档，不用于安装。

## dpl_39GEitYLUpQNzZANrKm4DcQs6jDN

### src/hupu-image-size.js

UID：`1a94340e83d96fee84367009317c5de04bcfbb6b`

```javascript
// V2: test landscape aspect ratio; preserve original image URL and post content.
try {
 const root=JSON.parse($response.body);
 const items=root.result && root.result.data;
 let changed=0;
 if(Array.isArray(items)) for(const item of items){
  const d=item.data;
  if(!d || d.type!=="mt" || !Array.isArray(d.pics) || d.pics.length!==1 || Number(d.total_pics)!==1) continue;
  const p=d.pics[0]; if(!p || p.type!=="common" || Number(p.is_gif)!==0) continue;
  const w=Number(p.width),h=Number(p.height);
  if(!(w>0 && h>0) || h/w<=0.5) continue;
  p.width="360"; p.height="180"; changed++;
 }
 console.log("Hupu image V2 changed: "+changed);
 $done(changed?{body:JSON.stringify(root)}:{});
} catch(e){$done({});}

```

### src/hupu-image-size.plugin

UID：`8c49e3a44969e5e55d9f03d08dc456886d826858`

```ini
#!name=虎扑图片缩小测试
#!desc=更新时间：2026-12-11 21:41（北京时间）｜第二版：测试单张图片宽高比
[Script]
http-response ^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[^/]+\/buffer\/hotList(?:\?|$) script-path=https://hupu-image-size-test.vercel.app/hupu-image-size.js?v=2, requires-body=true, timeout=10, tag=虎扑图片缩小
[MITM]
hostname = games.mobileapi.hupu.com

```

## dpl_9s3JQKZR3qojSSFyrksmyCZn9X68

### src/hupu-image-size.js

UID：`ec0d411490ed4b5f06aab100fda83d0bc6cb7073`

```javascript
// V3: test reduced card height; preserve original image URL and post content.
try {
 const root=JSON.parse($response.body);
 const items=root.result && root.result.data;
 let changed=0;
 if(Array.isArray(items)) for(const item of items){
  const d=item.data;
  if(!d || d.type!=="mt" || !Array.isArray(d.pics) || d.pics.length!==1 || Number(d.total_pics)!==1) continue;
  const p=d.pics[0]; if(!p || p.type!=="common" || Number(p.is_gif)!==0) continue;
  const w=Number(p.width),h=Number(p.height);
  if(!(w>0 && h>0) || h/w<=1/3) continue;
  p.width="300"; p.height="100"; changed++;
 }
 console.log("Hupu image V3 changed: "+changed);
 $done(changed?{body:JSON.stringify(root)}:{});
} catch(e){$done({});}

```

### src/hupu-image-size.plugin

UID：`0155bb5028222cc729b1e2056a8a02c2b0fed124`

```ini
#!name=虎扑图片缩小测试
#!desc=更新时间：2026-12-11 21:54（北京时间）｜第三版：进一步压缩单图展示高度
[Script]
http-response ^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[^/]+\/buffer\/hotList(?:\?|$) script-path=https://hupu-image-size-test.vercel.app/hupu-image-size.js?v=3, requires-body=true, timeout=10, tag=虎扑图片缩小
[MITM]
hostname = games.mobileapi.hupu.com

```

## dpl_BvsVE4urAF64h8mUKD5gGwYH5oZs

### src/hupu-image-size.js

UID：`3c091d7b86060e819038d36598a8af0437e343e9`

```javascript
// V4: compact static images in recommendation posts and highlighted replies
try {
 const root=JSON.parse($response.body); let changed=0;
 function compact(pics){
  if(!Array.isArray(pics)) return;
  for(const p of pics){
   if(!p || p.type!=="common" || Number(p.is_gif)!==0) continue;
   const w=Number(p.width), h=Number(p.height);
   if(!(w>0 && h>0) || h/w<=1/3) continue;
   p.width="300"; p.height="100"; changed++;
  }
 }
 for(const item of (root.result?.data || [])){
  const d=item.data; if(!d || d.type!=="mt") continue;
  compact(d.pics);
  if(Array.isArray(d.light_replies)) for(const r of d.light_replies) compact(r.pics);
 }
 console.log("Hupu image V4 changed: "+changed);
 $done(changed?{body:JSON.stringify(root)}:{});
} catch(e){$done({});}

```

### src/hupu-image-size.plugin

UID：`98938d1f15a7a302a87b3ca41358cf130002b64e`

```ini
#!name=虎扑图片缩小测试
#!desc=更新时间：2026-12-11 21:57（北京时间）｜第四版：单图、多图及亮回复图片缩小测试
[Script]
http-response ^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[^/]+\/buffer\/hotList(?:\?|$) script-path=https://hupu-image-size-test.vercel.app/hupu-image-size.js?v=4, requires-body=true, timeout=10, tag=虎扑图片缩小
[MITM]
hostname = games.mobileapi.hupu.com

```

## dpl_C7GCpdxerByJpo8khQSXKemkQAXs

### src/hupu-image-size.js

UID：`27cbb092e65bd5fa3468267b84e161d20bc12412`

```javascript
// V5: test actual CDN thumbnail dimensions in feed only
try {
 const root=JSON.parse($response.body);let changed=0;
 function compact(pics,reply){
  if(!Array.isArray(pics))return;
  for(const p of pics){
   if(!p || (p.type!=="common" && !(reply && p.type==null)) || Number(p.is_gif)!==0)continue;
   if(typeof p.url!=="string" || !/^https:\/\/i\d+\.hoopchina\.com\.cn\//.test(p.url))continue;
   const url=p.url.replace(/(x-oss-process=image\/resize,w_)690(?=\/|&|$)/,(_,prefix)=>prefix+"180");
   if(url!==p.url){p.url=url;changed++;}
  }
 }
 for(const item of (root.result?.data||[])){
  const d=item.data;if(!d || d.type!=="mt")continue;
  compact(d.pics,false);
  if(Array.isArray(d.light_replies))for(const r of d.light_replies)compact(r.pics,true);
 }
 console.log("Hupu V5 CDN thumbnails: "+changed);
 $done(changed?{body:JSON.stringify(root)}:{});
}catch(e){$done({});}

```

### src/hupu-image-size.plugin

UID：`825cd49668091e77a4246d4250d9eff3121700b5`

```ini
#!name=虎扑图片缩小测试
#!desc=更新时间：2026-12-11 22:00（北京时间）｜第五版：推荐流实际缩略图尺寸测试
[Script]
http-response ^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[^/]+\/buffer\/hotList(?:\?|$) script-path=https://hupu-image-size-test.vercel.app/hupu-image-size.js?v=5, requires-body=true, timeout=10, tag=虎扑图片缩小
[MITM]
hostname = games.mobileapi.hupu.com

```

## dpl_BwrLnZrn5wG8LDGgv1DVCyiXphE2

### src/hupu-image-size.js

UID：`396ee6b4d6b518f4546100a8c32ecbc26c84d592`

```javascript
// V6: test HTML rendering of recommendation-feed images, preserve original URLs.
try {
 const root=JSON.parse($response.body); let changed=0;
 function compact(d){
  if(!d || typeof d.content!=="string" || !/<img\b/i.test(d.content))return;
  d.content=d.content.replace(/<img\b[^>]*>/gi,tag=>{
   if(/\bstyle\s*=/i.test(tag))return tag;
   changed++;
   return tag.replace(/\s*\/?>$/, ' style="max-width:120px!important;max-height:120px!important;width:auto!important;height:auto!important;object-fit:contain!important">');
  });
 }
 for(const item of (root.result?.data||[])){
  const d=item.data;if(!d || d.type!=="mt")continue;
  compact(d);
  if(Array.isArray(d.light_replies))for(const r of d.light_replies)compact(r);
 }
 console.log("Hupu V6 HTML images: "+changed);
 $done(changed?{body:JSON.stringify(root)}:{});
}catch(e){$done({});}

```

### src/hupu-image-size.plugin

UID：`4aed7c62579f5e2afea8386e54a64f7f6666c85c`

```ini
#!name=虎扑图片缩小测试
#!desc=更新时间：2026-12-11 22:03（北京时间）｜第六版：HTML图片布局测试，恢复原图清晰度
[Script]
http-response ^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[^/]+\/buffer\/hotList(?:\?|$) script-path=https://hupu-image-size-test.vercel.app/hupu-image-size.js?v=6, requires-body=true, timeout=10, tag=虎扑图片缩小
[MITM]
hostname = games.mobileapi.hupu.com

```
