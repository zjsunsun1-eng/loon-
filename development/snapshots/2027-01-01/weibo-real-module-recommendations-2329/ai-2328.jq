def obj: type=="object";
def card($n): obj and .category=="card" and (.data|obj) and ((.data.card_type|tostring)==($n|tostring));
def ai: card(236) and (.data.wboxScheme|type)=="string" and (.data.wboxScheme|test("([?&])id=c3enfrfqc3(&|$)")) and (.data.wboxScheme|test("([?&])page=pages(?:/|%2[fF])globalCardV1(?:/|%2[fF])index(&|$)")) and ((.data.wboxParam.titleCardData.user.idstr|tostring)=="7892270010" or (.data.wboxParam.titleCardData.user.id|tostring)=="7892270010");
def ai_group: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and ((.items|length)==2 or (.items|length)==3) and (.items[0]|ai) and (.items[1]|card(197)) and ((.items|length)==2 or (.items[2]|card(6)));
. as $root | try (if (.items|type)=="array" then .items |= map(select((try (ai_group or ai) catch false)|not)) else . end) catch $root
