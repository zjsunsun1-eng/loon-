'use strict';
const fs = require('node:fs'), vm = require('node:vm'), crypto = require('node:crypto'), readline=require('node:readline');
const A='https://api.weibo.cn/2/statuses/container_detail_comment';
const FLAG=['weibo_iron_fan','weibo_block_tip','weibo_robot_summary','weibo_author_purchase_comment'];
const sha='e8acf6af6cd7c0174ee9835174c72c9031b7336cd1dae1bba56615744aa8d54e';
const field='(x?.commentAdType?.[marker]===undefined?x?.commentAdType:Number(x.commentAdType[marker]))';
const guard='ordinaryUnmarkedZero(x)';
const extra=`function ordinaryUnmarkedZero(x) {
  const d=x?.data;
  const quiet=v=>v===undefined || v===false || v===0 || v==="0" || v?.[marker]==="0";
  return x?.category==="detail" && x.type==="comment" && d?.item_category==="comment" &&
    x.commentAdType==="0" && [x.commentAdSubType,x.adType,x.ad_state,x.is_ad,x.commercial_id,
    d.is_ad,d.commercial_id,d.commentAdType,d.commentAdSubType,d.ad_state,d.adType,
    x.promotion,d.promotion,x.ad_object,d.ad_object].every(quiet);
}
`;
const stable=fs.readFileSync(process.argv[2],'utf8');
if(crypto.createHash('sha256').update(stable).digest('hex')!==sha||stable.split(field).length!==2)throw Error('wrong frozen baseline');
const edited=stable.replace('function transform(',extra+'function transform(').replace(field,'(!'+guard+'&&'+field+')');
const old=new vm.Script(stable), candidate=new vm.Script(edited);
const same=(a,b)=>require('node:util').isDeepStrictEqual(a,b);
const eligible=x=>{
  const d=x?.data;
  const quiet=v=>v===undefined||v===false||v===0||v==="0";
  return x?.category==='detail'&&x.type==='comment'&&d?.item_category==='comment'&&x.commentAdType==='0'&&
    ['commentAdSubType','adType','ad_state','is_ad','commercial_id','promotion','ad_object'].every(k=>quiet(x[k]))&&
    ['is_ad','commercial_id','commentAdType','commentAdSubType','ad_state','adType','promotion','ad_object'].every(k=>quiet(d[k]));
};
function replay(script,body,mask, url=A, status=200){
  let answer, calls=0;
  const args={weibo_reply_ad:false};
  for(let i=0;i<FLAG.length;++i)args[FLAG[i]]=Boolean(mask&(1<<i));
  script.runInNewContext({$request:{url},$response:{status,body},$argument:args,$done(x){++calls;answer=x.body??body;}},{timeout:1800});
  if(calls!==1||typeof answer!=='string')throw Error('callback contract');
  return answer;
}
function subsequence(a,b){
  let i=0; const missing=[];
  for(const v of a){if(i<b.length&&same(v,b[i]))++i;else missing.push(v);}
  if(i!==b.length)throw Error('lost or changed extra rows');
  return missing;
}
function compare(body,T){
  const base=JSON.parse(body);
  if(!Array.isArray(base?.items))return false;
  T.responses++;
  const targets=base.items.filter(eligible).length;
  T.eligible_original_rows+=targets;
  for(let k=0;k<16;k++){
    const aa=replay(old,body,k), bb=replay(candidate,body,k);
    if(k===0&&(aa!==body||bb!==body))throw Error('all off changed bytes');
    const a=JSON.parse(aa), b=JSON.parse(bb);
    const {items:ai,...ar}=a,{items:bi,...br}=b;
    if(!same(ar,br)||!Array.isArray(ai)||!Array.isArray(bi))throw Error('root changed');
    const restored=subsequence(bi,ai);
    const removedCandidate=subsequence(base.items,bi), removedControl=subsequence(base.items,ai);
    if(restored.some(x=>!eligible(x))||(!(k&1)&&(aa!==bb)))throw Error('unapproved difference');
    T.comparisons++;
    if(k===1){
      T.stable_iron_only_removed+=removedControl.length;
      T.candidate_iron_only_removed+=removedCandidate.length;
      T.restored_iron_only+=restored.length;
    }
  }
  return true;
}
function stats(){return {responses:0,eligible_original_rows:0,stable_iron_only_removed:0,candidate_iron_only_removed:0,restored_iron_only:0,comparisons:0};}
function smoke(){
  const ordinary=(flag,data={})=>({category:'detail',type:'comment',commentAdType:flag,data:{item_category:'comment',...data}});
  const banner={category:'detail',type:'comment_header_tip',data:{tip_type:3,tip_biz_type:0,tip_msg:'查看我的铁粉关系',tip_scheme:'sinaweibo://cardlist?fixture=1'}};
  const T=stats();
  const data={items:[ordinary("0"),ordinary(0),ordinary("0",{is_ad:1}),{...ordinary("0"),type:"trend"},ordinary(1),banner],cursor:'keep'};
  compare(JSON.stringify(data),T);
  if(T.restored_iron_only!==1||T.stable_iron_only_removed!==5||T.candidate_iron_only_removed!==4)throw Error('isolated regression');
  const b=JSON.stringify(data);
  if(replay(candidate,b,1,A+'wrong')!==b||replay(candidate,b,1,A,206)!==b||replay(candidate,'malformed',1)!=='malformed')throw Error('out of scope processing');
  return T;
}
async function main(){
  const simulated=smoke();
  if(process.argv[3]==='smoke'){ console.log('SMOKE',JSON.stringify(simulated));return; }
  const groups={original:stats(),captured:stats()};
  let skipped=0,seen=0;
  for await (const line of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){
    if(++seen>200)throw Error('case bound');
    const row=JSON.parse(line);let selected;
    for(const key of ['original','captured']){
      const c=row[key]; if(typeof c?.text!=='string')continue;
      const body=c.encoding==='base64'?Buffer.from(c.text,'base64').toString('utf8'):c.encoding==null?c.text:null;
      if(!body||body.length>3*1024*1024)continue;
      try{JSON.parse(body);}catch{continue;}
      if(compare(body,groups[key])){selected=key;break;}
    }
    if(!selected)++skipped;
  }
  console.log('PHASE4',JSON.stringify({simulated,groups,skipped}));
}
main().catch(()=>{ process.stderr.write('Phase 4 replay failed (raw input withheld)\n');process.exitCode=1; });
