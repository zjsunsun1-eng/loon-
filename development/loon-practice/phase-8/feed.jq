def badge($s): type=="object" and (.text|type)=="string" and .text==$s;
def safe_tags: .feedContent.smallTags | if type=="array" then . else [] end;
def row: type=="object" and (.feedContent|type)=="object";
def hongbao: row and (.feedType|type)=="number" and .feedType==10023
  and (.feedContent.templateName|type)=="string" and .feedContent.templateName=="hongbao";
def ad: row and any(safe_tags[]; badge("广告"));
def editorial: row and any(safe_tags[]; badge("置顶") or badge("推荐"));
. as $in |
if type=="object" and (.data|type)=="object" and (.data.list|type)=="array" then
  [.data.list[] | select((editorial or ((($hb and hongbao) or ($ads and ad))|not)))] as $keep |
  if ($keep|length)>0 and ($keep|length)<(.data.list|length) then .data.list=$keep else $in end
else $in end
