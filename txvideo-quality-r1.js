/* Standalone Tencent Video quality preference. Does not modify rights, DRM, auth, keys, selected format response, or CDN URLs. */
(() => {
  const finish = output => $done(output || {});
  try {
    const req = $request || {};
    const match = /^https?:\/\/(svv|vv)\.video\.qq\.com\/getvinfo(?:\?[^#]*)?$/.exec(req.url || "");
    const arg = typeof $argument === 'object' && $argument ? $argument : {};
    if (!match || req.method !== 'POST' || arg.enabled !== true) return finish();
    const mode = arg.quality;
    if (mode !== '720P' && mode !== '1080P') return finish();
    const key = 'dot.txvideo.quality.r1.' + match[1] + '.' + mode;
    const readState = () => {
      try { const v = JSON.parse($persistentStore.read(key) || '{}'); return Number(v.until) > Date.now() ? v.level : ''; } catch (_) { return ''; }
    };
    const setState = level => {
      try { $persistentStore.write(JSON.stringify({level,until:Date.now()+300000}),key); } catch (_) {}
    };
    const body = req.body;
    const h = req.headers || {};
    const type = Object.keys(h).find(k=>k.toLowerCase()==='content-type');
    if (typeof body !== 'string' || body.length > 65536 || !type ||
      !/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(String(h[type]))) return finish();
    // Match a single exact form field; retain every surrounding byte. Never touch cKey, token, DRM, VIP or preview flags.
    const fields = body.split('&');
    const defs = fields.filter(v=>v.split('=',1)[0]==='defn');
    if (defs.length !== 1 || !/^defn=(?:auto|shd|fhd)$/.test(defs[0])) return finish();
    const defn=defs[0].slice(5);
    if (typeof $response === 'undefined') {
      if (defn !== 'auto') return finish(); // user's explicit quality selection wins
      const state=readState();
      if (state==='auto') return finish();
      const target = mode==='1080P' && state!=='shd' ? 'fhd' : 'shd';
      const output=fields.map(v=>v===defs[0]?'defn='+target:v).join('&');
      console.log('腾讯视频画质：请求'+(target==='fhd'?'1080P':'720P')+'；结果由服务器决定');
      return finish({body:output});
    }
    // Observer only: network response remains byte-exact. A lower or failed server result
    // prevents repeated forcing on later native auto requests. Never replay a request.
    const status=Number($response.status);
    if (status>=100&&status<200) return finish();
    if (defn==='auto' && readState()==='auto') return finish();
    const target=defn==='fhd'?'fhd':defn==='shd'?'shd':mode==='1080P'&&readState()!=='shd'?'fhd':'shd';
    let selected=null;
    if (status===200 && typeof $response.body==='string' && $response.body.length<=2097152){
      const data=$response.body;
      try {
        const j=JSON.parse(data), rows=j?.fl?.fi;
        if(Array.isArray(rows)){const a=rows.filter(r=>r && Number(r.sl)===1);if(a.length===1)selected=a[0].name;}
      } catch (_) {
        // Actual old XML response has flat <fi> blocks under <fl>; read fields only.
        const fl=/<fl(?:\s[^>]*)?>([\s\S]*?)<\/fl>/.exec(data);
        if(fl){const out=[];for(const m of fl[1].matchAll(/<fi(?:\s[^>]*)?>([\s\S]*?)<\/fi>/g)){
          if(/<sl>\s*1\s*<\/sl>/.test(m[1])){const n=/<name>\s*(sd|hd|shd|fhd)\s*<\/name>/.exec(m[1]);if(n)out.push(n[1]);}
        } if(out.length===1)selected=out[0];}
      }
    }
    if (selected && ['sd','hd','shd','fhd'].includes(selected)) console.log('腾讯视频画质：服务端选中 '+({sd:'270P',hd:'480P',shd:'720P',fhd:'1080P'}[selected])+'（格式声明，未验证实际视频尺寸）');
    if(status!==200 || (selected && selected!==target && !(target==='shd'&&selected==='fhd'))){
      if(target==='fhd')setState('shd');else setState('auto');
      console.log('腾讯视频画质：下一次原生自动请求回退'+(target==='fhd'?'720P':'原始自动档'));
    }
    return finish();
  } catch (_) { return finish(); }
})();
