from pathlib import Path
import hashlib
src=(Path(__file__).resolve().parents[3] / 'loon-practice/phase-13/data/data-policy.cjs').read_text()
assert 'Buffer.byteLength(source)>lim.bytes' in src
assert src.count('module.exports=')==1
core=src[:src.index('module.exports=')].replace('Buffer.byteLength(source)>lim.bytes','source.length*3>lim.bytes') # conservative UTF-8 upper bound; fail closed earlier
wrapper=r'''
const route=/^https:\/\/api\.paper-demo\.invalid\/v1\/shelf$/;
const adapter={items:['data','cards'],evidence:['commercial'],evidenceValue:'paid',kind:['kind'],kindValue:'promotion',issuer:['source'],issuerValue:'ad-platform-fixture',protect:['protected']};
function headers(value){
 if(!value || typeof value!=='object')return null;
 const result=Object.create(null);
 for(const k of Object.keys(value)){
  const key=k.toLowerCase(); if(Object.hasOwn(result,key)||typeof value[k]!=='string')return null; result[key]=value[k];
 }
 return result;
}
function run(req,res,args){
 if(args?.hide_demo!==true && args?.hide_demo!=='true')return {};
 if(req?.method!=='GET'||!route.test(req?.url)||Number(res?.status??res?.statusCode)!==200)return {};
 const rh=headers(req.headers), h=headers(res.headers);
 if(!rh||!h||['range','if-range','if-none-match','if-modified-since','if-match','if-unmodified-since'].some(k=>Object.hasOwn(rh,k)))return {};
 // Unknown header contracts fail open. Never touch signed or encoded data.
 const permitted=['content-type','content-encoding','content-length','cache-control'];
 if(Object.keys(h).some(k=>!permitted.includes(k)))return {};
 if(!/^application\/json(?:;\s*charset=utf-8)?$/i.test(h['content-type']||'')||h['content-encoding']&&h['content-encoding'].toLowerCase()!=='identity')return {};
 // No rewriting content-length headers: restrict fixture contract to absent header.
 if(Object.hasOwn(h,'content-length')||h['cache-control']!=='no-store')return {};
 const r=filterBody(res.body,{hidePromo:true},adapter);
 return r.removed?{body:r.body}:{};
}
try { $done(run($request,$response,$argument)); } catch (_) {$done({});}
'''
result='// SYNTHETIC-ONLY; P13 core adapted for a conservative no-Buffer byte cap. No network calls.\n(function(){\n'+core+wrapper+'\n})();\n'
Path('candidate.js').write_text(result)
print('P13 source sha256',hashlib.sha256(src.encode()).hexdigest())
