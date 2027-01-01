def obj: type=="object";
def isexact: type=="string" and (gsub("^[[:space:]]+|[[:space:]]+$";"")|.=="相关用户" or .=="超话社区");
def hdr: if type=="string" then isexact elif obj then any([.title,.name,.text,.content,.contents,.arrayText,.desc,.title_text,.header_title,.header_text,.title_contents][];hdr) elif type=="array" then any(.[];hdr) else false end;
def heading: obj and (.category=="cell" or .category=="card" or .category=="dynamic") and any([.title,.header,.data.title,.data.desc,.data.hint,.data.text,.data.header,.data.header_title,.data.title_text][];hdr);
def labeled: obj and (.category=="group" or .category=="card" or .category=="module" or .category=="dynamic") and any([.header,.header_title,.header_text,.data.header,.data.title,.data.desc,.data.hint,.data.header_title,.data.title_text][];hdr);
def ordinary: obj and .category=="feed" and (.data|obj) and .data.item_category=="status";
def module_child: obj and ( (.category=="card" and (.data|obj) and (((.data.card_type|tostring)=="10") or ((.data.card_type|tostring)=="25") or ((.data.card_type|tostring)=="30") or ((.data.card_type|tostring)=="197") or ((.data.user|obj) and (.data.buttons|type)=="array") or (.data.page_id|type)=="string" and (.data.page_id|startswith("100808")))) or (.category=="dynamic" and (.type=="searchLine" or .type=="search_direct_item")) or (.category=="cell" and .type=="span") );
def labeled_group: obj and .category=="group" and (.items|type)=="array" and ((labeled) or ((.items|length)>0 and (.items[0]|heading)));
def cleanlist:
 . as $xs | reduce range(0;length) as $i ({out:[],skip:false};
   ($xs[$i]) as $x |
   if (try ($x|labeled_group) catch false) then .skip=false | .out += [($x|.items|=map(select(ordinary))|del(.header,.header_title,.header_text)|if (.data|obj) then .data|=del(.header,.title,.desc,.hint,.header_title,.title_text) else . end|select((.items|length)>0))]
   elif (try ($x|heading) catch false) then .skip=true
   elif .skip and (try ($x|module_child) catch false) then .
   elif (try ($x|labeled) catch false) then .skip=false
   else .skip=false | .out += [($x|if obj and .category=="group" and (.items|type)=="array" then .items |= cleanlist | if (.items|length)==0 then empty else . end else . end)] end) | .out;
. as $root | try (if obj and (.items|type)=="array" and ((.pageData.containerid|type)!="string" or (.pageData.containerid|test("^(100103|231522)type(?:=|%3[Dd])1(?:&|%26|$)"))) then .items |= cleanlist else . end) catch $root
