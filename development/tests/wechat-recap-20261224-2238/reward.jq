. as $root | try (if type=="object" and .base_resp.ret==0 and (.reward_money|type)=="array"
  and (.reward_money|length)==6 and all(.reward_money[];type=="string")
  and (.articles|type)=="array" and (.min_price|type)=="string" and (.max_price|type)=="string"
  then .reward_money=[] else . end) catch $root
