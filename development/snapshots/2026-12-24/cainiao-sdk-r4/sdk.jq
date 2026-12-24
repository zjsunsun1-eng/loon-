def known_rule:
  (type == "object") and (.class == "com.cainiao.adx.api.domain.response.ExtPidResult$ExtPidRule")
  and (.pitId == "553") and (.appId == "2")
  and ((.requestTiming == "ALWAYS") or (.requestTiming == "NEVER"))
  and ([.openSdkDirectRequest, .openServerBiddingRealtimeRequest, .openServerBiddingPreloadRequest] | all(. == "true" or . == "false"));
def known_config:
 (type == "object") and (.pitId == "1827")
 and ((.materialContentMapper | type) == "object")
 and ((.materialContentMapper["553"] | type) == "object")
 and (.materialContentMapper["553"].class == "com.cainiao.adx.api.domain.response.ExtPidResult")
 and ((.materialContentMapper["553"].extPidRuleConfig | type) == "array");
. as $root | try (
 if (.api == "mtop.cainiao.guoguo.nbnetflow.ads.mshow.cn") and ((.data | type) == "object") and ((.data["1827"] | type) == "array") then
 .data["1827"] |= map(if known_config then
   .materialContentMapper["553"].extPidRuleConfig |= map(if known_rule then
       .requestTiming = "NEVER" | .openSdkDirectRequest = "false" | .openServerBiddingRealtimeRequest = "false" | .openServerBiddingPreloadRequest = "false"
     else . end)
 else . end)
 else . end
) catch $root
