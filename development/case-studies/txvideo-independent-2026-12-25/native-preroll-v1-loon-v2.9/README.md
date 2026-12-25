# V2.9 normal-mode request/response telemetry, diagnostic-only release candidate

This is a diagnostic-only patch. Existing V2.8 request routing and payload edits are untouched. A separate default-off request rule for the exact existing JCE endpoints can set the local persistent-store values; it returns an empty `$done({})` and never changes a body/header. Existing response script exposes the latest sent play/preload observations alongside its existing response observations. The request frame predicate is intentionally tied to the observed envelope layout; unknown ones pass through and report unrecognized. No raw traffic or credentials are logged.

Proposed Loon request rule to add under [Script] only after separate deployment authorization (replace path with actual deployed URL):
```
request if ${observation} == true && ${url} ~= /^https?:\/\/(?:iacc\.qq\.com|iconn-acc\.video\.qq\.com)\/(?:\?[^#]*)?$/ && ${request.method} == "POST" then script("REQUEST_OBSERVE_URL") with requires_body=true, binary_body_mode=true, timeout=5, debug=false, tag="腾讯视频JCE请求观察V2.9"
```

Also change current response-script URL to the diagnostic response wrapper; its body filtering is byte-equivalent to V2.8. Do not claim this fixes ads. Interpret latest sent and received observations only in the same brief cold-start/play test window:
* Both fresh: request and response reach Loon; compare list/removal results.
* Sent fresh, response absent/stale: response path or parsing has not been demonstrated (existing response script may still report generic parse error).
* Neither fresh but latest-request fresh for another command: normal HTTP hook executes, but no play JCE observed; cached/native alternate path remains possible.
* No fresh request observations: hook/runtime or different transport remains possible; do not claim cache is proven.
* Preload command 89205 is statically named, no real occurrence so far, diagnostic only (never modified).

Suggested [Argument] entry: `observation = switch,false,type=boolean,tag=JCE请求/响应时序观察（临时）`.

## Static and real-traffic findings
- Same IPA's `QADTempletUtils.viewTypeToClassNameMap`: at 0xb6a4380 type 3 NSNumber constant 0x173ecf08 maps via helper 0xb56a358 to `QLJCEAdInsideEmptyItem`; at 0xb6a43a4 type 4 constant 0x173ecf20 maps via 0xb6a4e7c to `QLJCEAdInsideVideoItem`. `QADVideoAdModel.processResponce:error:` at 0xb6b7054 converts wrappers through this helper before populating the native video ad list. `QADPreloadPreAdCacheResult.hasValidOrder` at 0xb675a48 requires the actual video item class. Thus the observed V2.8 rewrite of [4,4,3,3,3] to [3,3,3] keeps real empty ad placeholders and prevents those rewritten responses yielding a valid cached roll order. It does not clear a previously cached order.
- Command mapping static table 0x17404a98 / 0x173a8428 / 0x173a8480: `AdInsidePreloadAd` value 0x5c75 (23669), hypothetical wire command 89205 (offset mapping of established JCE commands); not observed and not modified. `adInsideVideo` 0xf8fe, wire 129278 actually observed in both outgoing/incoming packet header, confirmed 19 real requests.
- `config.ab.qq.com/tab/GetTabRemoteConfig` three real captured responses prior to this patch (1445 idx439/1015 and 1448 idx520); actual structural protobuf key entries lack both `ios_nx_netframework_compatible` variants, `ios_jce_map`, `network_resolve_config`, and all `iqad_*` keys. Existing old third-party AB manipulation cannot be validated from these captures.
- Real replay totals: 7 HARs, 131 captured outgoing JCE frames recognized, 131 correlated response outer command IDs match request, 19 roll-ad commands, 10 config commands, 0 predicted preload commands. 923 matched responses yield body byte-equality with V2.8 (35 actual changes). Synthetic invalid/truncated outer request frame tests: 3 passed; persistent storage failure returns original, and disabling diagnostics leaves response headers untouched. All unmodified originals remain unmodified. No live normal-mode effectiveness is claimed.

## Later client switch evidence
QADFreeAdCacheManager.shouldPlayVideoAdInVideoId:freeAdInterval: calls QADVideoAdDiffConfig.globalConfig.disablePreAd. Native setter default false is proven at 0xb6b6794 (outlined helper sets w2=0); singleton configWithChid tailcalls defaultConfig, only one direct selector-call reference to setter. All seven HARs lack the field in plaintext; no supported remote rewrite is established. Likewise the free-ad interval reads QADTabManager AB keys; cached eligibility does not prove a network config override. Avoid fabricated fields or changing VIP/quality/other business data.

This version is a diagnostic observation, not an additional proven ad removal change. Genuine native IPA V1 is separately delivered; test it with the Tencent Loon plugin disabled, and use V2.9 on unmodified app only for meaningful comparison.

## 2026-12-25 13:48 Beijing real-device user feedback
- User reported: “修改ipa能去掉关闭广告了，插件还是不行”. Native IPA V1 is user-reported effective; exact ad category in the wording and whether the Loon plugin was disabled during IPA testing are not independently confirmed. No claim of all ad categories, repeatability, playback regression, or independent lab validation. The result is materially distinct from the earlier offline tests.
- Loon V2.9 remains unsuccessful on the user’s device; diagnostics and existing response rewrites do not establish effective normal-mode ad removal. Keep the native V1 and untouched original as separate rollback-capable artifacts; do not promote V2.9 as a successful fix. Continue evidence-driven protocol investigation; record which native pre-ad decision inputs are actually available to Loon. No raw IPA, HAR, session data or personal identifiers are included here.
