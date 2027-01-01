def target: type=="object" and .category=="card" and (.data|type)=="object" and ((.data.card_type|tostring)=="248") and .data.hint=="大家都在搜" and (.data.tag_list|type)=="array";
. as $root | try (if (.pageHeader.data.items|type)=="array" then .pageHeader.data.items |= map(select((try target catch false)|not)) else . end) catch $root
