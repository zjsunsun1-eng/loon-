def target: type=="object" and .category=="group" and .type=="vertical" and (.analysis_extra|type)=="string" and ((.analysis_extra|split("|")|index("newtimeline_positive_card:1"))!=null) and (.items|type)=="array";
. as $root | try (if .action=="insert" and (.items|type)=="array" then .items |= map(select((try target catch false)|not)) else . end) catch $root
