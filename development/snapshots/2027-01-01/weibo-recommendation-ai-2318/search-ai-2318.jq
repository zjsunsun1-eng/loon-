def obj: type=="object";
def islabel: if type=="string" then
  (gsub("<[^>]*>";"") | gsub("^[[:space:]]+|[[:space:]]+$";"") |
  test("^(热点|你感兴趣的|你可能感兴趣的|你感兴趣|你可能感兴趣|根据你的搜索推荐|AI[[:space:]]*生成|AI[[:space:]]*参考[0-9]+篇微博生成)([[:space:]：:·｜|]+.*)?$";"i"))
  else false end;
def labelbox:
  if type=="string" then islabel
  elif obj then any([.content_auth_title,.title,.text,.name,.label,.label_text,.title_text,.tag_name,.recommend_reason,.reason,.desc,.description,.content,.contents,.arrayText,.title_contents,.header_title,.header_text][]; labelbox)
  elif type=="array" then any(.[];labelbox)
  else false end;
def meta: [.content_auth_info,.content_auth_info_dark,.title_source,.title,.status_title,.recommend_reason,.recommend_reason_text,.recommend_source,.recommend_title,.recommend_info,.recommend_label,.label,.label_text,.mblogtypename,.source,.source_reason,.source_text,.tag_struct,.header,.header_title,.header_text,.extra_title];
def feed_target:
  obj and .category=="feed" and (.data|obj) and .data.item_category=="status" and any(((.data|meta)+meta)[];labelbox);
def group_target:
  obj and (.category=="group" or .category=="card" or .category=="dynamic" or .category=="module") and any([.header,.header.title,.header.text,.header_title,.header_text,.data.header,.data.header.title,.data.title,.data.title_source,.data.title_text,.data.recommend_reason,.data.recommend_label,.data.label,.data.recommend_info][];labelbox);
def aiuser: if obj then ((.idstr|tostring)=="7892270010" or (.id|tostring)=="7892270010" or .screen_name=="微博智搜" or .name=="微博智搜") else false end;
def ai_card:
  obj and .category=="card" and (.data|obj) and ((.data.card_type|tostring)=="236") and
  ((.data.wboxParam.titleCardData.user|aiuser) or ((.data.wboxScheme|type)=="string" and (.data.wboxScheme|test("([?&])id=c3enfrfqc3(&|$)")) and (.data.wboxScheme|test("([?&])page=pages(?:/|%2[fF])globalCardV1(?:/|%2[fF])index(&|$)"))));
def ai_feed:
  obj and .category=="feed" and (.data|obj) and .data.item_category=="status" and
  ((.data.user|aiuser) or (any(((.data|meta)+meta)[];labelbox) and any([.data.content_auth_info.content_auth_title,.data.content_auth_info_dark.content_auth_title,.data.label,.data.title_source.name][];.=="回答")));
def ai_target: ai_card or ai_feed;
def ai_associated:
  ai_target or (obj and .category=="card" and (.data|obj) and (((.data.card_type|tostring)=="197") or ((.data.card_type|tostring)=="6" and ([(.data.desc // ""),(.data.title // ""),(.data.text // "")]|any(.[];type=="string" and test("^(查看|了解)更多")))))) or (obj and .category=="cell" and .type=="span");
def ai_group:
  obj and .category=="group" and (.items|type)=="array" and any(.items[];ai_target) and all(.items[]; ai_associated);
def clean_home:
  if (try (feed_target or group_target) catch false) then empty
  elif obj and .category=="group" and (.items|type)=="array" then .items|=map(clean_home) | if (.items|length)==0 then empty else . end
  else . end;
def clean_search:
  if (try (ai_target or ai_group) catch false) then empty
  elif obj and .category=="group" and (.items|type)=="array" then .items |= map(clean_search) | if (.items|length)==0 then empty else . end
  else . end;
. as $root | try (if obj and (.items|type)=="array" then .items |= map(clean_search) else . end) catch $root
