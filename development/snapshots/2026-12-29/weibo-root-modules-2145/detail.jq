def obj: type=="object";
def card($n): obj and .category=="card" and (.data|obj) and .data.card_type==$n and .data.is_detail==true;
def rg: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and (.items|length)==2;
def rv: rg and (.items[0]|card(4) and .data.actionlog.act_code==6073) and (.items[1]|card(86) and (.data.sub_cards|type)=="array" and (.data.sub_cards|length)>0 and all(.data.sub_cards[];obj and .card_type==87 and .show_type==1 and (.pic|type)=="string" and (.scheme|type)=="string" and (.scheme|startswith("sinaweibo://detail"))));
def note: rg and (.items[0]|card(4)) and (.items[1]|card(238) and .data.is_remark==1 and (.data.mblog|obj) and (.data.title_desc_color|type)=="string");
def supertopic: obj and .origin_object_type=="topic" and .type==1 and (.page_id|type)=="string" and (.page_id|startswith("100808")) and (.url|type)=="string" and (.url|startswith("sinaweibo://tabbar?")) and (.buttons|type)=="array" and (.buttons|length)>0;
. as $root | try (
 (if (.pageHeader.data.items|type)=="array" then .pageHeader.data.items |= (. as $xs | [range(0;length) as $i | $xs[$i] as $x | select(((($video=="true") and ($x|rv)) or (($note=="true") and ($x|note)))|not) | $x]) else . end)
 | (if $super=="true" and (.detailInfo.status|obj) and (.detailInfo.status.common_struct|type)=="array" then .detailInfo.status.common_struct |= map(select(supertopic|not)) else . end)
) catch $root
