// Common four-module filter; exact identity + page, never a broad network rule.
function wb4Filter(body,on) {
 const ids={e2tymx47d6:['pages/discoverdialog/discoverdialog'],vortj0z422:['pages/cny/cny','pages/discoverwindow/discoverwindow'],mqaxh72dt4:['pages/banner/banner'],a7hyx4xtgc:['pages/index/index']};
 if(!(on===true||on==='true'||on===1||on==='1')||typeof body!=='string'||body.length>3*1024*1024||!Object.keys(ids).some(x=>body.includes(x)))return body;
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x), norm=x=>x.replace(/%2f/ig,'/'), hit=(id,page)=>Object.prototype.hasOwnProperty.call(ids,id)&&ids[id].includes(page);
 function sm(s){if(typeof s!=='string'||!s.startsWith('sinaweibo://wbox?'))return false;const qs=s.slice(17).split('&'),a=qs.filter(x=>x.startsWith('id=')).map(x=>x.slice(3)),b=qs.filter(x=>x.startsWith('page=')).map(x=>norm(x.slice(5)));return a.length===1&&b.length===1&&hit(a[0],b[0]);}
 function dir(x){if(!obj(x))return false;const a=[...new Set([x.id,x.appId,x.appid,x.wboxId,x.wbox_id].filter(v=>typeof v==='string'))],b=[...new Set([x.page,x.pagePath,x.page_path].filter(v=>typeof v==='string').map(norm))];return [x.scheme,x.wboxScheme,x.wbox_scheme].some(sm)||(a.length===1&&b.length===1&&hit(a[0],b[0]));}
 const marker='__wb4_exact_number_v1__';
 const int=(v,n)=>v===n||v?.[marker]===String(n);
 function protect(x){const d=x?.data;return obj(x)&&((x.category==='feed'&&d?.item_category==='status'&&!int(d?.is_ad,1))||(x.category==='detail'&&['status','comment'].includes(x.type))||(x.item_category==='status'&&!int(x.is_ad,1))||x.item_category==='comment'||x.category==='comment');}
 function owned(x){if(!obj(x)||protect(x))return false;const d=x.data||{},marked=['card','wboxcard','dynamic','module','wbox','ad'].includes(x.category)||['wbox','ad'].includes(x.type)||typeof x.card_type==='number'||typeof d.card_type==='number'||obj(x.card_type)&&marker in x.card_type||obj(d.card_type)&&marker in d.card_type||int(x.is_ad_card,1)||int(x.is_ad,1)||int(x.card_ad_style,1);return (marked&&(dir(x)||dir(d)||dir(d.ad_wbox)||dir(d.adWbox)))||dir(x.ad_wbox)||dir(x.adWbox);}
 function spacer(x){return obj(x)&&((x.category==='card'&&int(x.data?.card_type,143)&&x.data?.is_detail===true)||(x.category==='cell'&&x.type==='span'&&Object.keys(x).every(k=>['category','type','style'].includes(k))));}
 function group(x){return obj(x)&&x.category==='group'&&Array.isArray(x.items)&&x.items.length&&x.items.some(owned)&&x.items.every(y=>owned(y)||spacer(y));}
 const names=new Set('ad_wbox adWbox ad_card adCard ad_popup adPopup ad_banner adBanner splash_ad splashAd adx_popup adxPopup discoverdialog discoverDialog discoverwindow discoverWindow banner float_banner floatBanner splash interactive_splash interactiveSplash'.split(' '));
 const lists=new Set('items cards datas modules list components componentList common_struct'.split(' ')),dedicated=new Set('modules components componentList'.split(' '));
 let changed=false;
 function clean(x,depth=0){if(depth>80)throw Error('depth');if(Array.isArray(x))return x.map(z=>clean(z,depth+1));if(!obj(x))return x;for(const k of Object.keys(x)){const v=x[k];if(names.has(k)&&(dir(v)||owned(v))){delete x[k];changed=true;continue;} if(lists.has(k)&&Array.isArray(v)){x[k]=v.flatMap(z=>{if(owned(z)||group(z)||(dedicated.has(k)&&!protect(z)&&dir(z))){changed=true;return [];}const before=obj(z)&&z.category==='group'&&Array.isArray(z.items)&&z.items.length>0;const nxt=clean(z,depth+1);if(before&&Array.isArray(nxt.items)&&nxt.items.length===0){changed=true;return [];}return [nxt];});}else x[k]=clean(v,depth+1);}return x;}
 try {
  // Preserve every numeric token, including 64-bit IDs; reject collisions.
  JSON.parse(body,(k,v)=>{if(k===marker)throw Error('reserved');return v;});
  const lex=/"(?:\\[\s\S]|[^"\\])*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+\-]?\d+)?/g;
  const x=JSON.parse(body.replace(lex,s=>s[0]==='"'?s:'{"'+marker+'":"'+s+'"}'));
  const y=clean(x);
  return changed?JSON.stringify(y).replace(new RegExp('\\{"'+marker+'":"(-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[Ee][+\\-]?\\d+)?)"\\}','g'),'$1'):body;
 }catch{return body;}
}
