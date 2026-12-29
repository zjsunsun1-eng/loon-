def target: type=="object" and .type=="red_dot" and .source=="red_dot" and (.containerid|type)=="string" and (.containerid|test("^(100103|231522)type(?:=|%3[Dd])61(?:&|%26|$)"));
if type=="object" and (.tab_mark_list|type)=="array" then .tab_mark_list |= map(select(target|not)) else . end
