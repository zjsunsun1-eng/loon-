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
def cleardot: if $reddot=="true" and (.pageData.apiPath=="searchall") and (.channelInfo.channelConfig.channelType=="search_result") and (.channelInfo.channels|type)=="array" then .channelInfo.channels |= map(if redtab then del(.dot) else . end) else . end;
. as $root | try (cleardot | if comprehensive then (
 (if (.items|type)=="array" then .items |= map(select(((($ai=="true") and (ai or groupai)) or (($float=="true") and (card(291) and (.data|floor))) or (($recent=="true") and (recent or recentmore or recentgroup)))|not)) else . end)
 | (if $float=="true" and (.footer|footer) then del(.footer) else . end)
 | (if $float=="true" and (.loadedInfo.serviceMap.discuss_floor|floor) then del(.loadedInfo.serviceMap.discuss_floor) else . end)
 | (if $rank=="true" and (.items|type)=="array" then .items |= map(cleanfeed) else . end)
) else . end) catch $root
