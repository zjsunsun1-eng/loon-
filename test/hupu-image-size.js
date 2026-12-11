// Only recommendation feed, only single ordinary static image.
try {
 const root=JSON.parse($response.body);
 const items=root.result && root.result.data;
 if(Array.isArray(items)) for(const item of items){
  const d=item.data;
  if(!d || d.type!=="mt" || !Array.isArray(d.pics) || d.pics.length!==1 || Number(d.total_pics)!==1) continue;
  const p=d.pics[0]; if(!p || p.type!=="common" || Number(p.is_gif)!==0) continue;
  const w=Number(p.width),h=Number(p.height);
  if(!(w>0 && h>0)) continue;
  const s=Math.min(1,180/w,180/h);
  if(s<1){p.width=String(Math.max(1,Math.round(w*s)));p.height=String(Math.max(1,Math.round(h*s)));}
 }
 $done({body:JSON.stringify(root)});
} catch(e){$done({});}
