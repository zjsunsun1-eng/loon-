// Cainiao: locally return the observed empty response for exactly the secondary splash request.
// No outbound request, storage, logging or credentials. All other requests fail open.
(function () {
  var reply = {headers:$request.headers || {}};
  function object(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }
  function decode(s) { return decodeURIComponent(s.replace(/\+/g," ")); }
  function parseData(body) {
    if (typeof body !== "string" || body.length > 65536 || body.length === 0) return null;
    var values = body.split("&"), result = null;
    // Real HAR uses precisely one field, data. Unknown envelopes pass through.
    if (values.length !== 1) return null;
    var pos = values[0].indexOf("=");
    if (pos < 0 || decode(values[0].slice(0,pos)) !== "data") return null;
    result = JSON.parse(decode(values[0].slice(pos+1)));
    return object(result) ? result : null;
  }
  try {
    var h = $request.headers || {}, ct = "", cl = "", pit = "", ver = "";
    Object.keys(h).forEach(function(k) { if (k.toLowerCase() === "content-type") ct = String(h[k]); if (k.toLowerCase() === "content-length") cl = String(h[k]); if (k.toLowerCase() === "nbnetflow-pit") pit = String(h[k]); if (k.toLowerCase() === "x-app-ver") ver = String(h[k]); });
    if ($request.method === "POST" && pit === "553" && ver === "8.11.1207" && /^10[345][0-9]{2}$/.test(cl) &&
        /^https:\/\/netflow-mtop\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.show\.cn\/1\.0(?:\?|$)/.test($request.url) &&
        /^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(ct)) {
      var data = parseData($request.body);
      if (data && data.pit === "553" && data.appName === "SplashRTB" && typeof data.condition === "string") {
        var condition = JSON.parse(data.condition), o = object(condition) && condition.option;
        if (object(o) && o.requestMode === 2 && !Object.prototype.hasOwnProperty.call(o,"doubleSplashEnabled") &&
            Array.isArray(o.cachedMaterialIds) && o.cachedMaterialIds.length === 0 &&
            Array.isArray(o.cachedAdIds) && o.cachedAdIds.length === 0 &&
            Array.isArray(o.imp) && o.imp.length === 1 && object(o.imp[0]) && object(o.imp[0].native)) {
          reply = {response:{status:200,headers:{"Content-Type":"application/json;charset=UTF-8","Cache-Control":"no-cache"},body:JSON.stringify({api:"mtop.cainiao.guoguo.nbnetflow.ads.show.cn",data:{result:[]},ret:["SUCCESS::调用成功"],v:"1.0"})}};
        }
      }
    }
  } catch (_) { reply = {headers:$request.headers || {}}; }
  $done(reply);
}());
