def obj: type=="object";
def flag($s;$key;$value): if ($s|type)=="string" then ($s|split("|")|index($key+":"+$value))!=null else false end;
def auth_hot: obj and ((.content_auth|tostring)=="5") and ((.content_auth_info.content_auth_title=="热点") or (.content_auth_info_dark.content_auth_title=="热点"));
def auth_ai: obj and ((.content_auth|tostring)=="5") and ((.mblog_statement|tostring)=="1");
def authlist: if type=="array" then any(.[];auth_hot or auth_ai) else false end;
def ai_tag: if obj then any(to_entries[]; (.key|startswith("1034:")) and (.value|obj) and ((.value.type|tostring)=="1" or (.value.type|tostring)=="2")) else false end;
def search_rec: flag(.analysis_extra;"recommend_source_type";"9") and flag(.analysis_extra;"listName";"interest");
def target: obj and .category=="feed" and (.data|obj) and .data.item_category=="status" and ((.data.content_auth_list|authlist) or (.data.ai_tag_info|ai_tag) or (.data|search_rec));
. as $root | try (if obj and (.items|type)=="array" then .items|=map(select((try target catch false)|not)) else . end) catch $root
