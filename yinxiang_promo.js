// Loon response script: only known promotional Thrift RPC replies.
// No network calls, logging of user data, or storage.
(function () {
  try {
    const a = typeof $argument === 'object' && $argument ? $argument : {};
    const input = $response.body;
    if (!(input instanceof Uint8Array) || input.length < 17) return $done({});
    const b = input;
    const d = new DataView(b.buffer, b.byteOffset, b.byteLength);
    if (d.getUint32(0) !== 0x80010002) return $done({});
    const n = d.getUint32(4);
    if (n < 1 || n > 128 || 12+n >= b.length) return $done({});
    const method = String.fromCharCode.apply(null, b.subarray(8,8+n));
    const p = 12+n; // includes original RPC sequence ID
    const isCard = method === 'getMarketingPromotionCardV4' && a.hide_banner === true;
    const isList = method === 'getMarketingPromotionActivityListV3' && a.hide_badge === true;
    if (isCard || isList) {
      // Observed success result: field 0, list<struct>, followed by stop.
      if (b.length < p+9 || b[p] !== 15 || b[p+1] !== 0 || b[p+2] !== 0 || b[p+3] !== 12 || b[b.length-1] !== 0) return $done({});
      if (d.getUint32(p+4) === 0) return $done({});
      // Preserve the exact protocol header; return an empty success list.
      const out = new Uint8Array(p+9);
      out.set(b.subarray(0,p));
      out.set([15,0,0,12,0,0,0,0,0],p);
      return $done({body:out});
    }
    if (method === 'getMarketingPromotionActivityEntry' && a.hide_badge === true) {
      // Only patch the exact two-boolean response schema captured on this version.
      const tail = [12,0,0,2,0,1,1,2,0,7,0,0,0];
      if (b.length !== p+tail.length || !tail.every((v,i)=>b[p+i]===v)) return $done({});
      const out = new Uint8Array(b);
      out[p+6] = 0;
      return $done({body:out});
    }
    return $done({});
  } catch (_) { return $done({}); }
})();
