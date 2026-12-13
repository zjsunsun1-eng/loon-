// Douyin: narrowly remove observed mini-game promotion card from framed protobuf.
// Preserve unknown fields, other frames and response on any parsing error.
(function(){
function cat(a){var n=0; a.forEach(function(x){n+=x.length});var r=new Uint8Array(n),p=0;a.forEach(function(x){r.set(x,p);p+=x.length});return r}
function ascii(s){return new Uint8Array(s.split("").map(function(x){return x.charCodeAt(0)}))}
function str(b){return Array.prototype.map.call(b,function(x){return String.fromCharCode(x)}).join("")}
function vi(b,p){var v=0,m=1;for(var j=0;j<10;j++){if(p>=b.length)throw Error("varint");var x=b[p++];v+=(x&127)*m;if(x<128)return [v,p];m*=128}throw Error("varint")}
function enc(v){var a=[];while(v>=128){a.push(v%128+128);v=Math.floor(v/128)}a.push(v);return new Uint8Array(a)}
function parse(b){var p=0,a=[];while(p<b.length){var s=p,k=vi(b,p);p=k[1];var n=Math.floor(k[0]/8),w=k[0]%8,v=null;if(!n)throw Error("field");if(w===0){p=vi(b,p)[1]}else if(w===1)p+=8;else if(w===5)p+=4;else if(w===2){var l=vi(b,p);p=l[1];if(l[0]>b.length-p)throw Error("length");v=b.slice(p,p+l[0]);p+=l[0]}else throw Error("wire");if(p>b.length)throw Error("bounds");a.push({n:n,w:w,v:v,raw:b.slice(s,p)})}return a}
function one(a,n){var q=a.filter(function(x){return x.n===n&&x.w===2});return q.length===1?q[0]:null}
function pack(n,b){return cat([enc(n*8+2),enc(b.length),b])}
function utf8(b){var s="";for(var i=0;i<b.length;i++)s+="%"+("0"+b[i].toString(16)).slice(-2);return decodeURIComponent(s)}
var hits=0;
function walk(b,path,depth){var a=parse(b),x=one(a,path[depth]);if(!x)return b;
if(depth===2){var key=one(parse(x.v),1);if(!key||str(key.v)!=="backend_cardinfo_request")return b}
if(depth===path.length-1){var item=parse(x.v),sub=one(item,5);if(!sub)return b;var detail=one(parse(sub.v),20);if(!detail)return b;var j=JSON.parse(utf8(detail.v));var ex=typeof j.extra==="string"?JSON.parse(j.extra):j.extra;if(j.card_type!==5||!j.mp_id||!ex||ex.start_btn_text!=="立即玩")return b;hits++;return cat(a.filter(function(z){return z!==x}).map(function(z){return z.raw}))}
var v=walk(x.v,path,depth+1);if(v===x.v)return b;return cat(a.map(function(z){return z===x?pack(z.n,v):z.raw}))}
function transform(b){var p=0,out=[];while(p<b.length){if(b[p]===10){out.push(b.slice(p,p+1));p++;continue}var j=p;while(j<b.length&&b[j]>=48&&b[j]<=57)j++;if(j===p||b[j]!==10)throw Error("frame");var n=Number(str(b.slice(p,j))),start=j+1,end=start+n;if(!Number.isSafeInteger(n)||end>b.length)throw Error("frame length");var v=b.slice(start,end),r=n?walk(v,[2,1,2,2,1,1,1],0):v;out.push(r===v?b.slice(p,end):cat([ascii(String(r.length)+"\n"),r]));p=end}return cat(out)}
try{var b=$response.body;if(b instanceof ArrayBuffer)b=new Uint8Array(b);if(!(b instanceof Uint8Array)||!b.length||b.length>2000000)throw Error("body");var r=transform(b);if(hits){console.log("Douyin mini-game cards removed: "+hits);$done({body:r})}else $done({})}catch(e){$done({})}
})();