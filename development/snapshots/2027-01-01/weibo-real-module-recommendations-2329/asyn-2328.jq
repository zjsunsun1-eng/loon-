def id: type=="string" and test("_-_infeed_may_interest_in_[0-9]+$");
def target: type=="object" and .category=="group" and .type=="vertical" and (.itemId|id) and (.items|type)=="array";
. as $root | try (if .action=="replace" and (.items|type)=="array" then .items |= map(select((try target catch false)|not)) else . end) catch $root
