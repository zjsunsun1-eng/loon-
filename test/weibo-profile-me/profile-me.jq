def title_text: .header.title.content | if type=="string" then gsub("^\\s+|\\s+$";"") else "" end;
def marker: .itemId // .itemid // "";
def protected:
  marker as $m | ["profileme_mine","100505_-_top8","100505_-_manage","100505_-_recentlyuser"] | index($m) != null;
def block:
  if type!="object" then false elif protected then false else
    title_text as $t |
    ((.items|type)=="array" and (
      ($t=="我的钱包") or ($t=="超话社区" and marker=="100505_-_chaohua")
    )) or
    (has("body") and .header.desc!=null and (
      ["2026微博之夜","2026 微博之夜","微博年度推荐","跨年电影愿","任务中心","双旦礼遇季","电竞暖冬宠粉季"] | index($t) != null
    ))
  end;
. as $root | try (
  if (.items|type)=="array" and any(.items[]; type=="object" and (marker=="profileme_mine")) then
    .items |= map(select(block|not))
  else . end
) catch $root
