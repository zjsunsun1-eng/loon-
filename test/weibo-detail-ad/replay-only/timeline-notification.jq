def push_card: type == "object" and .category=="cell" and .type=="title" and
  (.title.content|type)=="string" and (.title.content|startswith("开启通知")) and
  .button.normal.text=="去开启" and (.click.modules|type)=="array" and
  any(.click.modules[]; type=="object" and .type=="scheme" and (.scheme|type)=="string" and (.scheme|test("^sinaweibo://notifyguidev2([/?#]|$)")));
. as $root | try (if (.items|type)=="array" then .items |= map(select(push_card|not)) else . end) catch $root
