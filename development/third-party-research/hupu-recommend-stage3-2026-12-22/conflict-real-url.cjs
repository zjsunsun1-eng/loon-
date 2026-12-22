'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');const [source,fixture]=process.argv.slice(2);
const fixtures=JSON.parse(fs.readFileSync(fixture,'utf8')),src=fs.readFileSync(source,'utf8');const lines=src.split('\n');
function extract(l){
 const at=l.indexOf('${url} ~='),i0=l.indexOf('/',at),a=i0+1;let cls=false,esc=false;
 for(let j=a;j<l.length;j++){const c=l[j];if(esc){esc=false;continue}if(c==='\\'){esc=true;continue}if(c==='['){cls=true;continue}if(c===']'){cls=false;continue}if(c==='/'&&!cls){const flags=(l.slice(j+1).match(/^[a-z]*/)||[])[0];return new RegExp(l.slice(a,j),flags)}}
 throw Error('unparsed own route');
}
let routes=[];for(let i=0;i<lines.length;i++){const l=lines[i];if(l.startsWith('response if ')||l.startsWith('request if ')){routes.push({line:i+1,regex:extract(l)});}else if(l.startsWith('http-request ')){const m=l.match(/^http-request\s+(\S+)\s+script-path/);if(!m)throw Error('unparsed legacy');routes.push({line:i+1,regex:new RegExp(m[1],'i')});}}
let matches=fixtures.map(x=>routes.filter(r=>r.regex.test(x.req.url)).map(r=>r.line));console.log(JSON.stringify({scope:'actual captured target URLs checked against existing own patterns using ECMAScript regex, no Loon engine; flags ignored conservatively',ownPatterns:routes.length,realTargets:fixtures.length,ownUrlMatches:matches,explicitThirdPartyOverlap:'Cloinhc HupuClean.lpx line 27 same route body rewrite; can suppress candidate script per official docs'},null,2));

