def card($n): type=="object" and .category=="card" and (.data|type)=="object" and ((.data.card_type|tostring)==($n|tostring));
def target: type=="object" and .category=="group" and .type=="vertical" and (.items|type)=="array" and (.items|length)==2 and (.items[0]|card(42)) and ((.items[0].data.desc=="相关用户" and (.items[1]|card(30))) or (.items[0].data.desc=="超话社区" and (.items[1]|card(25))));
. as $root | try (if (.items|type)=="array" then .items |= map(select((try target catch false)|not)) else . end) catch $root
