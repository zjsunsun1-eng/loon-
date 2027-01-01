def obj: type=="object";
def islabel: if type=="string" then
  (gsub("<[^>]*>";"") | gsub("^[[:space:]]+|[[:space:]]+$";"") |
  test("^(热点|你感兴趣的|你可能感兴趣的|你感兴趣|你可能感兴趣)([[:space:]：:·｜|]+.*)?$"))
  else false end;
def labelbox:
  if type=="string" then islabel
  elif obj then any([.content_auth_title,.title,.text,.name,.label,.label_text,.title_text,.tag_name,.recommend_reason,.reason,.desc,.description][]; if type=="string" then islabel else false end)
  elif type=="array" then any(.[];labelbox)
  else false end;
def feed_target:
  obj and .category=="feed" and (.data|obj) and .data.item_category=="status" and
  any([.data.content_auth_info,.data.content_auth_info_dark,.data.title_source,.data.title,.data.status_title,.data.recommend_reason,.data.recommend_reason_text,.data.recommend_source,.data.recommend_title,.data.recommend_info,.data.recommend_label,.data.label,.data.label_text,.data.mblogtypename,.data.source,.data.tag_struct,.label,.title,.recommend_reason][];labelbox);
def group_target:
  obj and (.category=="group" or .category=="card") and
  any([.header,.header.title,.header.text,.data.header,.data.header.title,.data.title,.data.title_source,.data.recommend_reason,.data.recommend_label][];labelbox);
. as $root | try (if obj and (.items|type)=="array" then .items |= map(select((try (feed_target or group_target) catch false)|not)) else . end) catch $root
