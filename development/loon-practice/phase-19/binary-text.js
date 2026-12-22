/* Phase 19 portable bounded binary/text conversion; no host APIs or network. */
(function(root,factory){
 'use strict';
 var x=factory();
 if(typeof module==='object'&&module&&module.exports)module.exports=x;
 else root.BinaryText=x;
}(this,function(){
 'use strict';
 var MAX=1048576, ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
 var alphabet=new Uint8Array(64),decodeMap=new Int8Array(128),ii;
 for(ii=0;ii<128;ii++)decodeMap[ii]=-1;
 for(ii=0;ii<64;ii++){alphabet[ii]=ABC.charCodeAt(ii);decodeMap[alphabet[ii]]=ii;}
 function lookup(s,i){var c=s.charCodeAt(i);return c<128?decodeMap[c]:-1;}
 function fail(c){var e=Error(c);e.code=c;throw e;}
 function view(x){
  if(x instanceof ArrayBuffer){if(x.byteLength>MAX)fail('E_LIMIT');return new Uint8Array(x);}
  if(!(x instanceof Uint8Array)||!(x.buffer instanceof ArrayBuffer))fail('E_TYPE');
  if(x.byteLength>MAX)fail('E_LIMIT');
  // Recreate the exact region to detect detached buffers and preserve view offsets.
  return new Uint8Array(x.buffer,x.byteOffset,x.byteLength);
 }
 function copyBytes(x){var v=view(x),o=new Uint8Array(v.length);o.set(v);return o;}
 function encodeBase64(x){
  var v=view(x),out=new Uint8Array(4*Math.ceil(v.length/3)),parts=[],i,a,b,c,n,j=0;
  for(i=0;i<v.length;i+=3){
   a=v[i];b=i+1<v.length?v[i+1]:0;c=i+2<v.length?v[i+2]:0;n=(a<<16)|(b<<8)|c;
   out[j++]=alphabet[(n>>18)&63];out[j++]=alphabet[(n>>12)&63];
   out[j++]=i+1<v.length?alphabet[(n>>6)&63]:61;
   out[j++]=i+2<v.length?alphabet[n&63]:61;
  }
  for(i=0;i<out.length;i+=8192)parts.push(String.fromCharCode.apply(null,out.subarray(i,i+8192)));
  return parts.join('');
 }
 function decodeBase64(s){
  if(typeof s!=='string')fail('E_TYPE');
  if(s.length>4*Math.ceil(MAX/3))fail('E_LIMIT');
  if(s.length%4!==0)fail('E_BASE64');
  var pad=s.slice(-2)==='=='?2:s.slice(-1)==='='?1:0;
  var n=s.length/4*3-pad;
  if(n>MAX)fail('E_LIMIT');
  var out=new Uint8Array(n),i,a,b,c,d,j=0,last,p,q;
  for(i=0;i<s.length;i+=4){
   last=i+4===s.length;p=s[i+2]==='=';q=s[i+3]==='=';
   a=lookup(s,i);b=lookup(s,i+1);c=p?0:lookup(s,i+2);d=q?0:lookup(s,i+3);
   if(a<0||b<0||c<0||d<0||(p||q)&&!last||p&&!q||p&&(b&15)!==0||q&&!p&&(c&3)!==0)fail('E_BASE64');
   out[j++]=(a<<2)|(b>>4);
   if(!p)out[j++]=((b&15)<<4)|(c>>2);
   if(!q)out[j++]=((c&3)<<6)|d;
  }
  return out;
 }
 function scalar(s,i){
  var a=s.charCodeAt(i),b;if(a>=0xd800&&a<=0xdbff){
   if(i+1>=s.length)fail('E_UTF16');b=s.charCodeAt(i+1);if(b<0xdc00||b>0xdfff)fail('E_UTF16');return 0x10000+((a-0xd800)<<10)+(b-0xdc00);
  }if(a>=0xdc00&&a<=0xdfff)fail('E_UTF16');return a;
 }
 function encodeUTF8(s){
  if(typeof s!=='string')fail('E_TYPE');if(s.length>MAX)fail('E_LIMIT');
  var n=0,i,c;
  for(i=0;i<s.length;i++){c=scalar(s,i);n+=c<128?1:c<2048?2:c<65536?3:4;if(n>MAX)fail('E_LIMIT');if(c>=65536)i++;}
  var out=new Uint8Array(n),j=0;
  for(i=0;i<s.length;i++){
   c=scalar(s,i);
   if(c<128)out[j++]=c;
   else if(c<2048){out[j++]=0xc0|(c>>6);out[j++]=0x80|(c&63);}
   else if(c<65536){out[j++]=0xe0|(c>>12);out[j++]=0x80|((c>>6)&63);out[j++]=0x80|(c&63);}
   else{out[j++]=0xf0|(c>>18);out[j++]=0x80|((c>>12)&63);out[j++]=0x80|((c>>6)&63);out[j++]=0x80|(c&63);i++;}
  }return out;
 }
 function decodeUTF8(x){
  var v=view(x),parts=[],u=[],i=0,a,c,m,k,b,min;
  while(i<v.length){
   a=v[i++];if(a<128){c=a;m=0;min=0;}
   else if(a>=0xc2&&a<=0xdf){c=a&31;m=1;min=128;}
   else if(a>=0xe0&&a<=0xef){c=a&15;m=2;min=2048;}
   else if(a>=0xf0&&a<=0xf4){c=a&7;m=3;min=65536;}
   else fail('E_UTF8');
   if(i+m>v.length)fail('E_UTF8');
   for(k=0;k<m;k++){b=v[i++];if((b&0xc0)!==0x80)fail('E_UTF8');c=(c<<6)|(b&63);}
   if(c<min||c>0x10ffff||c>=0xd800&&c<=0xdfff)fail('E_UTF8');
   if(c>=65536){c-=65536;u.push(0xd800|(c>>10),0xdc00|(c&1023));}else u.push(c);
   if(u.length>=8192){parts.push(String.fromCharCode.apply(null,u));u=[];}
  }return parts.join('')+String.fromCharCode.apply(null,u);
 }
 return Object.freeze({copyBytes:copyBytes,encodeBase64:encodeBase64,decodeBase64:decodeBase64,encodeUTF8:encodeUTF8,decodeUTF8:decodeUTF8});
}));
