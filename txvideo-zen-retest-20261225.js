// Loon compatibility loader for ZenMoFiShi / Qx / Txvideoad.js.
// Original source remains on its author's GitHub; no traffic data is sent there.
(() => {
  const URL = "https://raw.githubusercontent.com/ZenmoFeiShi/Qx/051d63e2f5e17aabcf051dfdb7dc0c75a6a125c8/Txvideoad.js";
  const KEY = "txvideo.zen.051d63e2f5e17aabcf051dfdb7dc0c75a6a125c8";
  let finished = false;
  function finish(x) { if (!finished) { finished = true; $done(x || {}); } }
  function valid(s) {
    if (typeof s !== "string" || s.length !== 32184) return false;
    let h = 2166136261;
    for (let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
    return h===4200406696;
  }
  function bytes(x) {
    if (x instanceof Uint8Array) return x;
    if (x instanceof ArrayBuffer) return new Uint8Array(x);
    if (ArrayBuffer.isView(x)) return new Uint8Array(x.buffer,x.byteOffset,x.byteLength);
    return null;
  }
  function execute(s) {
    if (finished) return;
    try {
      if (!valid(s)) throw Error("upstream integrity mismatch");
      const resp = typeof $response === "undefined" ? undefined : $response;
      const req = {url:$request.url, bodyBytes:bytes($request.body)};
      const res = resp && {body:resp.body,bodyBytes:bytes(resp.body)};
      // Preserve youth-protection responses. Disable only the two upstream branches that modify them.
      const a = 'if (has("teenager_popup_ctrl", s, e)) {';
      const b = 'cmd === JCE_TEEN_CONFIG ? fixTeenConfig :';
      if (s.split(a).length!==2 || s.split(b).length!==2) throw Error("upstream layout mismatch");
      s=s.replace(a,'if (has("teenager_popup_ctrl", s, e)) return null; if (false) {')
         .replace(b,'cmd === JCE_TEEN_CONFIG ? null :');
      const done = x => {
        if (x && x.bodyBytes != null) {
          const b=bytes(x.bodyBytes);
          return finish(b ? {body:b} : {});
        }
        return finish(x && typeof x.body==="string" ? {body:x.body} : {});
      };
      new Function("$request","$response","$done",s)(req,res,done);
      finish({});
    } catch(e) { console.log("txvideo-zen adapter: "+e); finish({}); }
  }
  try {
    const cached=$persistentStore.read(KEY);
    if(valid(cached)) return execute(cached);
    $httpClient.get({url:URL,timeout:8},(err,res,data)=>{
      if (finished) return;
      if (err || !res || res.status!==200 || !valid(data)) {
        console.log("txvideo-zen upstream unavailable");
        return finish({});
      }
      try { $persistentStore.write(data,KEY); } catch(e) {}
      execute(data);
    });
  } catch(e) { console.log("txvideo-zen loader: "+e); finish({}); }
})();
