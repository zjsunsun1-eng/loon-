// Tencent Video UI ad modules only. Preserve unknown frames and original fields.
function clean(b,opt){
 const fail=()=>{throw Error('format')}, eq=(a,s)=>a&&a.length===s.length&&Array.prototype.every.call(a,(x,i)=>x===s.charCodeAt(i));
 const has=(a,s)=>{outer:for(let i=0;i<=a.length-s.length;i++){for(let j=0;j<s.length;j++)if(a[i+j]!==s.charCodeAt(j))continue outer;return true}return false};
 function read(a){let p=0,r=[];function v(){let n=0,m=1;for(let i=0;i<10;i++){if(p>=a.length)fail();let x=a[p++];if(i<6)n+=(x&127)*m;m*=128;if(x<128)return n}fail()}
 while(p<a.length){let s=p,k=v(),t=k%8,f=Math.floor(k/8),start=p;if(!f||f>536870911)fail();if(t===0)v();else if(t===1)p+=8;else if(t===5)p+=4;else if(t===2){let n=v();start=p;p+=n}else fail();if(p>a.length)fail();r.push({f,t,raw:a.subarray(s,p),v:a.subarray(start,p)})}return r}
 function enc(n){let a=[];while(n>=128){a.push(n%128+128);n=Math.floor(n/128)}a.push(n);return Uint8Array.from(a)}
 function cat(a){let z=new Uint8Array(a.reduce((n,x)=>n+x.length,0)),p=0;for(let x of a){z.set(x,p);p+=x.length}return z}
 const one=(a,f)=>{let z=a.filter(x=>x.f===f&&x.t===2);return z.length===1?z[0].v:null};
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 function patch(a,f,fn){let r=read(a),changed=false;let out=r.map(x=>{if(x.f!==f||x.t!==2)return x.raw;let v=fn(x.v);if(v===null){changed=true;return new Uint8Array(0)}if(v===x.v||same(v,x.v))return x.raw;changed=true;return cat([enc(f*8+2),enc(v.length),v])});return changed?cat(out):a}
 const ad=x=>has(x,'\x0a\x08business\x12\x02ad')&&has(x,'pgdt.gtimg.cn');
 function module(m){let a=read(m),u=one(a,10);if(opt.feed&&u&&a.length===1&&has(u,'type.googleapis.com/com.tencent.qqlive.protocol.pb.Module')&&has(u,'\x0a\x06mod_id\x12\x0amod_adfeed')&&ad(u)&&has(u,'ad_card_type'))return null;
 if(opt.carousel&&eq(one(a,2),'carousel_focus'))return patch(m,4,x=>patch(x,2,y=>patch(y,1,z=>{let k=read(z);return eq(one(k,2),'_ad_insert_mix_block')&&has(z,'ad_info')&&has(z,'pgdt.gtimg.cn')?null:z})));return m}
 // Separate trailer-ad response variant; never relax the legacy parser for other modules.
 if(opt.trailer&&b.length>=16&&b[0]===9&&b[1]===48&&!b[2]&&!b[3]&&b[14]===1&&b[15]===0){
  let d=new DataView(b.buffer,b.byteOffset,b.byteLength),h=16+d.getUint16(8);
  if(d.getUint32(4)===b.length&&h<b.length&&has(b.subarray(16,h),'qqlive_rsp_head')&&has(b.subarray(16,h),'trpc.ovb_galaxy.gateway.http_trpc')&&has(b.subarray(h),'mod_trailer_ad')){
   read(b.subarray(16,h));let body=b.subarray(h),fields=read(body),m=one(fields,1);
   if(m&&fields.every(x=>(x.t===2&&[1,2,5].includes(x.f))||(x.f===3&&x.t===0&&x.v.length===1&&x.v[0]===1))&&one(fields,5)){
    let a=read(m);if(a.length===2&&eq(one(a,1),'mod_trailer_ad')&&one(a,2)&&has(m,'mod_trailer_item')&&has(m,'type.googleapis.com/com.tencent.qqlive.protocol.pb.AdFeedImagePoster')&&ad(m)&&has(m,'ad_type')){
     let out=patch(body,1,()=>null);if(out.length){read(out);let z=cat([b.subarray(0,h),out]);new DataView(z.buffer).setUint32(4,z.length);return z;}
    }
   }
  }
 }
 if(b.length<16||b[0]!==9||b[1]!==48||b[2]||b[3]||b[10]||b[11]||b[12]||b[13]||b[14]||b[15])return b;
 let d=new DataView(b.buffer,b.byteOffset,b.byteLength),h=16+d.getUint16(8);if(d.getUint32(4)!==b.length||h>=b.length)return b;
 read(b.subarray(16,h));let body=b.subarray(h);let out=patch(body,1,m=>{let a=read(m),id=one(a,1);if(eq(id,'normal'))return patch(m,2,x=>patch(x,1,module));if(opt.detail&&eq(id,'outerPaster')&&ad(m)&&has(m,'ad_type'))return null;
 if(opt.waterfall&&id&&eq(one(a,6),'waterfall_feeds_module_mergeid')&&a.length===5&&a.every((x,i)=>x.t===2&&x.f===[1,2,3,5,6][i])){
  let section=one(a,2),k=read(section),list=one(k,5),name=one(k,4);
  if(k.length===6&&eq(one(k,11),'waterfall_feeds_section_mergeid')&&name&&name.length===id.length+8&&id.every((x,i)=>x===name[i])&&eq(name.subarray(id.length),'_section')&&list){
   let blocks=read(list);if(blocks.length===1&&blocks[0].f===1&&blocks[0].t===2){let card=read(blocks[0].v),any=one(card,4);if(any){let fields=read(any);if(eq(one(fields,1),'type.googleapis.com/com.tencent.qqlive.protocol.pb.AdFeedInfo')&&ad(any)&&has(any,'ad_type'))return null;}}
  }
 }return m});
 if(out===body||same(out,body)||!out.length)return b;read(out);let z=cat([b.subarray(0,h),out]);new DataView(z.buffer).setUint32(4,z.length);return z;
}
if(typeof module!=='undefined'&&module.exports)module.exports=clean;
else try{let a=$argument||{},on=k=>a[k]===true||a[k]==='true';let b=$response.body;if(b instanceof ArrayBuffer)b=new Uint8Array(b);if(!/^https:\/\/i\.video\.qq\.com\/$/.test($request.url)||$response.status!==200||!(b instanceof Uint8Array))$done({});else{let z=clean(b,{feed:on('feed'),carousel:on('carousel'),detail:on('detail'),waterfall:on('waterfall'),trailer:on('trailer')});if(z===b)$done({});else $done({body:z})}}catch(e){$done({})}
