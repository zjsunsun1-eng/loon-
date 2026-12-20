def iron_tip: type=="object" and .category=="detail" and .type=="comment_header_tip" and .data.tip_type==3 and .data.tip_biz_type==0 and
  (.data.tip_msg|type)=="string" and (.data.tip_msg|startswith("查看我的铁粉关系")) and
  (.data.tip_scheme|type)=="string" and (.data.tip_scheme|startswith("sinaweibo://cardlist?"));
def comment_survey: type=="object" and .category=="card" and .data.card_type==236 and
  .data.wboxParam.scene_type=="comment_list" and .data.wboxParam.business_line_code=="feed" and
  (.data.wboxScheme|type)=="string" and (.data.wboxScheme|startswith("sinaweibo://wbox?")) and
  (.data.wboxParam.survey_config.question_maps|type)=="array" and
  any(.data.wboxParam.survey_config.question_maps[]; type=="object" and (.options|type)=="array" and [.options[].desc]==["非常不满意","不满意","一般","满意","非常满意"] and
    (.title.content|type)=="array" and any(.title.content[]; type=="object" and (.text|type)=="string" and (.text|contains("是否感到满意"))));
. as $root | try (if (.items|type)=="array" then .items |= map(select((iron_tip or comment_survey)|not)) else . end) catch $root
