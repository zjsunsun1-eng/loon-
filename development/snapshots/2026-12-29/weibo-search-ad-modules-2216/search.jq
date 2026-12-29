def obj: type=="object";
def card($n): obj and .category=="card" and (.data|obj) and .data.card_type==$n;
def id($u): ($u|obj) and (($u.idstr|tostring)=="7892270010" or ($u.id|tostring)=="7892270010");
def ai: card(236) and (.data.wboxScheme|type)=="string" and (.data.wboxScheme|startswith("sinaweibo://wbox?")) and (.data.wboxScheme|test("([?&])id=c3enfrfqc3(&|$)")) and (.data.wboxScheme|test("([?&])page=pages(?:/|%2[fF])globalCardV1(?:/|%2[fF])index(&|$)")) and id(.data.wboxParam.titleCardData.user);
def groupai: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and ((.items|length)==2 or (.items|length)==3) and (.items[0]|ai) and (.items[1]|card(197)) and ((.items|length)==2 or (.items[2]|card(6) and .data.cate_id=="647" and (.data.scheme|type)=="string" and (.data.scheme|startswith("sinaweibo://selectchannel"))));
def buttons: obj and (.buttons|type)=="array" and any(.buttons[]; obj and (.scheme|type)=="string" and (.scheme|startswith("sinaweibo://sendweibo"))) and any(.buttons[]; obj and has("bot_guide") and (.scheme|type)=="string" and (.scheme|startswith("sinaweibo://search_redirect")));
def floor: buttons and (.title_contents|type)=="array" and (.floor_head_contents|type)=="array";
def footer: obj and .type=="searchResult" and (.data|obj) and .data.type==2 and .data.handler_type==2 and (.data.menus|type)=="array" and any(.data.menus[]; obj and .button_style=="search_expand" and (.params.scheme|type)=="string" and (.params.scheme|startswith("sinaweibo://sendweibo"))) and any(.data.menus[];obj and .button_style=="search_normal" and (.params.scheme|type)=="string" and (.params.scheme|startswith("sinaweibo://search_redirect")));
def hot: obj and .tag_type==2 and .origin_object_type=="hot_rank_darwin" and .bd_object_type=="hot_rank_darwin";
def cleanhot: if obj and (.tag_struct|type)=="array" then .tag_struct |= map(select(hot|not)) else . end;
def cleanfeed: if obj and .category=="feed" and (.data|obj) and .data.item_category=="status" then .data |= cleanhot elif obj and .category=="group" and (.items|type)=="array" then .items |= map(cleanfeed) else . end;
def comprehensive: (.pageData.containerid|type)=="string" and (.pageData.containerid|test("^(100103|231522)type(?:=|%3[Dd])1(?:&|%26|$)"));
def redtab: obj and .pageDataType=="flow" and .apiPath=="searchall" and .scroll_api=="search/realtime" and (.containerid|type)=="string" and (.containerid|test("^(100103|231522)type(?:=|%3[Dd])61(?:&|%26|$)")) and (.dot|obj) and (.dot.request_mark_interval|type)=="number";
def recent: card(58) and .data.type==0 and (.data.scheme|type)=="string" and (.data.scheme|test("^sinaweibo://cardlist[?]containerid=(100103|231522)type(?:=|%3[Dd])264(?:&|%26|$)"));
def recentmore: obj and .category=="card" and (.data|obj) and ((.data.card_type|tostring)=="6") and ((.data.cate_id|tostring)=="26") and (.data.scheme|type)=="string" and (.data.scheme|test("^sinaweibo://cardlist[?]containerid=(100103|231522)type(?:=|%3[Dd])246(?:&|%26|$)"));
def readfeed: obj and .category=="feed" and (.data|obj) and .data.item_category=="status" and (.data.analysis_extra|type)=="string" and (.data.analysis_extra|test("([&|])cate=26(&|[|]|$)"));
def recentgroup: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and (.items|length)==2 and (.items[-1]|recentmore) and all(.items[0:-1][];readfeed);
def cardnum($n): obj and .category=="card" and (.data|obj) and ((.data.card_type|tostring)==($n|tostring));
def feed: obj and .category=="feed" and (.data|obj) and .data.item_category=="status";
def adid($s): if ($s|type)=="string" and ($s|test("[|]res_from:ads[|]")) and ($s|test("(^|&)cate=353&")) then ([$s|match("(&|^)adid=([^&|]+)")|.captures[1].string][0] // "") else "" end;
def nativead: feed and ((.data.ad_state|tostring)=="1") and ((.data.content_auth|tostring)=="5") and (adid(.data.analysis_extra)!="");
def adbanner: cardnum(22) and (.data.pic_items|type)=="array" and (adid(.data.anchorId)!="");
def adgroup: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and (.items|length)==2 and (.items[0]|adbanner) and (.items[1]|nativead) and adid(.items[0].data.anchorId)==adid(.items[1].data.analysis_extra);
def legacyad: feed and .data.is_ad==1 and (.data.promotion|obj) and (.data.ad_object|obj) and ((.data.ad_state==1 and .data.mblogtype==1) or (.data.content_auth_info.content_auth_title=="广告" and .data.content_auth_info_dark.content_auth_title=="广告"));
def hotmore: cardnum(6) and ((.data.cate_id|tostring)=="26") and (.data.scheme|type)=="string" and (.data.scheme|test("^sinaweibo://cardlist[?]containerid=(100103|231522)type(?:=|%3[Dd])60(?:&|%26|$)"));
def supercard: cardnum(25) and ((.data.cate_id|tostring)=="575") and (.data.scheme|type)=="string" and (.data.scheme|test("^sinaweibo://pageinfo[?]containerid=100808")) and (.data.analysis_extra|type)=="string" and (.data.analysis_extra|test("(&|[|])data_type=litigant_topic(&|[|]|$)"));
def superfeed: feed and (.data.topic_id|type)=="string" and (.data.topic_id|startswith("1022:100808")) and (.data.scheme|type)=="string" and (.data.scheme|test("([?&])next_fid=232530_supergroup(&|$)")) and (.data.analysis_extra|type)=="string" and (.data.analysis_extra|test("(&|[|])cate=31(&|[|]|$)")) and (.data.common_struct|type)=="array" and any(.data.common_struct[];obj and .origin_object_type=="topic");
def supersingle: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and (.items|length)==1 and (.items[0]|(supercard or superfeed));
def removemod: (($ads=="true") and (nativead or adgroup or legacyad)) or (($super=="true") and (supersingle or supercard or superfeed)) or (($hotmore=="true") and hotmore);
def clearmod: if obj and .category=="group" and (.items|type)=="array" then .items |= map(select(((($hotmore=="true") and hotmore) or (($super=="true") and supercard))|not)) else . end;
def cleardot: if $reddot=="true" and (.pageData.apiPath=="searchall") and (.channelInfo.channelConfig.channelType=="search_result") and (.channelInfo.channels|type)=="array" then .channelInfo.channels |= map(if redtab then del(.dot) else . end) else . end;
. as $root | try (cleardot | if comprehensive then (
 (if (.items|type)=="array" then .items |= map(select(((($ai=="true") and (ai or groupai)) or (($float=="true") and (card(291) and (.data|floor))) or (($recent=="true") and (recent or recentmore or recentgroup)) or removemod)|not)) else . end)
 | (if ($ads=="true" or $super=="true" or $hotmore=="true") and (.items|type)=="array" then .items |= map(clearmod) else . end)
 | (if $float=="true" and (.footer|footer) then del(.footer) else . end)
 | (if $float=="true" and (.loadedInfo.serviceMap.discuss_floor|floor) then del(.loadedInfo.serviceMap.discuss_floor) else . end)
 | (if $rank=="true" and (.items|type)=="array" then .items |= map(cleanfeed) else . end)
) else . end) catch $root
