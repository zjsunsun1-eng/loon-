def recap_item:
  type == "object" and .subject_name == "如风爱梦幻" and
  .link_type == "LINK_TYPE_MP_APPMSG" and .item_show_type == 0 and .service_type == 0 and
  (.title | type) == "string" and (.title | length) > 0 and
  (.url | type) == "string" and (.url | startswith("https://mp.weixin.qq.com/s?"));
. as $root | try (
  if type=="object" and .base_resp.ret==0 and (.ainfos|type)=="array"
     and (.ainfos|length)==6 and all(.ainfos[];recap_item)
  then .ainfos=[] else . end
) catch $root
