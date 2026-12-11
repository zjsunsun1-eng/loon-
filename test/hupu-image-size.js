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
