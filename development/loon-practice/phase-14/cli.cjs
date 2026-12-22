'use strict';
const fs=require('node:fs'),{parseConfig,LIMIT}=require('./parser.cjs'),{analyze,MAX_PLUGINS}=require('./model.cjs');
// Explicit local inputs only. Findings contain anonymous config IDs, not file paths, URLs or rules.
function scan(paths,mode){
 if(!Array.isArray(paths)||!paths.length||paths.length>MAX_PLUGINS)throw Error('bounded file count');
 const cfg=paths.map((p,i)=>{
  const st=fs.statSync(p);
  if(!st.isFile()||st.size>LIMIT.text)throw Error('bounded ordinary files only');
  const id='input'+String(i+1).padStart(2,'0');
  const c=parseConfig(fs.readFileSync(p,'utf8'),{name:id,mode});
  return {...c,id};
 });
 const data=analyze(cfg);
 return {...data,files:cfg.map(c=>({id:c.id,actions:c.rows.length,unknown:c.unknown.length}))};
}
if(require.main===module){
 const args=process.argv.slice(2), flags=args.filter(x=>x.startsWith('--'));
 const files=args.filter(x=>!x.startsWith('--'));
 if(!args.length||flags.some(x=>!['--fail-high','--strict','--local-config','--help'].includes(x))||flags.includes('--help')){
  console.log('Usage: node cli.cjs [--local-config] [--fail-high|--strict] owned-file.plugin [...]');
  process.exitCode=flags.includes('--help')?0:64;
 }else try{
  const result=scan(files,flags.includes('--local-config')?'local':'plugin');
  console.log(JSON.stringify(result,null,2));
  const hasHigh=result.findings.some(x=>x.severity==='high-static');
  const hasReview=result.findings.some(x=>x.severity==='review')||result.counts.unknownLines||result.counts.reportOmitted||result.counts.dnsUnknown;
  if((flags.includes('--fail-high')||flags.includes('--strict'))&&hasHigh||flags.includes('--strict')&&hasReview)process.exitCode=2;
 }catch{console.error('Invalid or unsupported local input (path withheld).');process.exitCode=64;}
}
module.exports={scan};
