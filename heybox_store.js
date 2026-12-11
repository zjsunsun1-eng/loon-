// Game library only. Preserve other pages and fail open on unexpected data.
(function(){
  try {
    const a=typeof $argument==="object"&&$argument?$argument:{};
    const on=k=>a[k]===true||a[k]==="true";
    const url=$request.url||"";
    if(!/^https:\/\/api\.xiaoheihe\.cn\/game\/all_recommend\/v2(?:\?|$)/i.test(url))return $done({});
    const d=JSON.parse($response.body);
    if(!d||!d.result||!Array.isArray(d.result.all_list))return $done({});
    const old=d.result.all_list;
    const map={"为你推荐":"store_recommend","即将上线":"store_upcoming","为你推荐更多":"store_more","Steam促销":"store_steam","黑盒热销":"store_hot","安利墙":"store_wall"};
    const m=url.match(/[?&]offset=(\d+)(?:&|$)/);
    const offset=m?Number(m[1]):0;
    let keep=!(offset>=3&&on("store_more")), section=offset>=3?"为你推荐更多":"",out=[],pending=[],removed=false;
    for(const x of old){
      if(!x||typeof x!=="object"){if(keep)out.push(x);continue;}
      if(x.type==="space"){if(keep&&!removed)pending.push(x);continue;}
      if(x.type==="title"){
        section=x.name||"";
        keep=!(Object.prototype.hasOwnProperty.call(map,section)?on(map[section]):on("store_other"));
      }
      const hide=!keep||(on("store_header")&&x.type==="header")||(on("store_shortcuts")&&(x.type==="mini_app_v2"||x.type==="mini_app_v3"))||(on("store_single")&&x.type==="middle_game_card_video")||(on("store_other")&&x.type==="game_card_single_with_tab");
      if(hide){pending=[];removed=true;continue;}
      if(out.length&& !removed)out.push(...pending);
      pending=[];removed=false;out.push(x);
    }
    if(!removed&&out.length)out.push(...pending);
    if(JSON.stringify(old)===JSON.stringify(out))return $done({});
    d.result.all_list=out;
    return $done({body:JSON.stringify(d)});
  }catch(_){return $done({});}
})();
