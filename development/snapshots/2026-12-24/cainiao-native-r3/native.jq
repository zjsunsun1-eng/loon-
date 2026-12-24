def pit553: (type == "object") and (.pitId == "553") and ((.materialContentMapper | type) == "object");
def is_cache_control: pit553 and (.materialContentMapper.adxContentTag == "invalid_preloaded_ads");
def is_forbid: pit553 and ((.materialContentMapper.forbidSplashAdInfo | type) == "object");
def is_splash_ad: pit553 and (is_cache_control | not) and (is_forbid | not) and ((.materialContentMapper.class == "com.cainiao.adx.api.domain.response.FlyAd") or ((.materialContentMapper.adProperties | type) == "object" and (.materialContentMapper.adProperties.splashAdCategory != null)) or (((.materialContentMapper.templateCode | type) == "string") and ((.materialContentMapper.templateCode | contains("splash")) or (.materialContentMapper.templateCode | contains("preload_cn_")))));
def native_forbid($ts): {
  adUtArgs:"", adsBizParameter:"", adsPlanEndHhMm:"0", adsPlanStartHhMm:"0", boothId:"0",
  currTimestamp:$ts, endTimestamp:"3051245696000", id:"69791", materialAction:"",
  materialContentMapper:{forbidSplashAdInfo:{reason:null,forbid:"true",class:"com.cainiao.adx.api.domain.response.ForbidSplashAdInfo"},advRecGmtModifiedTime:"1789713151000"},
  materialContentMapperMD5:"3ac3c31d5fd769c3bc89dd6bbb9eb214",
  materialId:"51518", materialImg:"", materialText:"", newVer:"0",
  pitId:"553", pitTypeName:"", reportId:"def_ads:69791", showPos:"0",
  startTimestamp:"1788941696000", utLdArgs:""
};
. as $root | try (
  if (.api == "mtop.cainiao.guoguo.nbnetflow.ads.show.cn") and ((.data.result | type) == "array") then
    .data.result |= (
      . as $old |
      map(if is_forbid then .materialContentMapper.forbidSplashAdInfo.forbid = "true" elif is_cache_control then . elif is_splash_ad then empty else . end) as $clean |
      if ($old | length) > 0 and ($old | all(is_splash_ad or is_cache_control or is_forbid)) and ($old | any(is_splash_ad)) and ($clean | any(is_forbid) | not) and (($old | map(select(is_splash_ad)) | first | .currTimestamp | type) == "string") and ($old | map(select(is_splash_ad)) | first | .currTimestamp | test("^[0-9]{13}$")) then
        $clean + [native_forbid($old | map(select(is_splash_ad)) | first | .currTimestamp)]
      else $clean end
    )
  else . end
) catch $root
