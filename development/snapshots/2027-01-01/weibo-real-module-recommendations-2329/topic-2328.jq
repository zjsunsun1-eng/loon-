def id: type=="string" and test("_-_infeed_may_interest_in_[0-9]+$");
def target: type=="object" and .category=="card" and (.data|type)=="object" and ((.data.card_type|tostring)=="1010") and .data.asyn_api_path=="container/asyn" and (.data.itemid|id) and (.data.asyn_api_params.itemid|id);
. as $root | try (if (.items|type)=="array" then .items |= map(select((try target catch false)|not)) else . end) catch $root
