(() => {
  const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const eligible = item => {
    const v = item?.data;
    if (!obj(v) || v.is_ad_card !== 1 || v.is_detail !== true || !obj(v.promotion)) return false;
    return (item.category === 'card' && v.card_type === 222 && obj(v.feedback_button)) ||
      (item.category === 'wboxcard' && v.card_type === 236 && obj(v.wboxParam?.cardData?.ad_video));
  };
  // Copy the original JSON spans; avoid rounding unrelated large numeric IDs.
  function spans(s, path) {
    const ws = n => { while (n < s.length && /\s/.test(s[n])) n++; return n; };
    const quoted = n => {
      for (let j = n + 1; j < s.length; j++) {
        if (s[j] === '\\') j++;
        else if (s[j] === '"') return j + 1;
      }
      throw Error('string');
    };
    const end = n => {
      if (s[n] === '"') return quoted(n);
      if (s[n] === '{' || s[n] === '[') {
        let depth = 1;
        for (let j = n + 1; j < s.length; j++) {
          if (s[j] === '"') j = quoted(j) - 1;
          else if (s[j] === '[' || s[j] === '{') depth++;
          else if ((s[j] === ']' || s[j] === '}') && --depth === 0) return j + 1;
        }
        throw Error('nested');
      }
      let j = n;
      while (j < s.length && !/[\s,}\]]/.test(s[j])) j++;
      if (j === n) throw Error('value');
      return j;
    };
    let n = ws(0);
    for (const key of path) {
      if (s[n] !== '{') return null;
      let match = -1;
      for (let j = ws(n + 1); s[j] !== '}';) {
        if (s[j] !== '"') throw Error('key');
        const k = quoted(j), a = ws(ws(k) + 1);
        if (JSON.parse(s.slice(j, k)) === key) {
          if (match >= 0) return null;
          match = a;
        }
        j = ws(end(a));
        if (s[j] === ',') j = ws(j + 1);
        else if (s[j] !== '}') throw Error('object');
      }
      if (match < 0) return null;
      n = match;
    }
    if (s[n] !== '[') return null;
    const elements = [];
    let j = ws(n + 1);
    while (s[j] !== ']') {
      const e = end(j);
      elements.push([j,e]);
      j = ws(e);
      if (s[j] === ',') j = ws(j + 1);
      else if (s[j] !== ']') throw Error('array');
    }
    return [n, j, elements];
  }
  try {
    const s = $response.body;
    if (!/^https:\/\/api\.weibo\.cn\/2\/statuses\/container_detail(?:\?|$)/.test($request.url) ||
        typeof s !== 'string') return $done({});
    const header = JSON.parse(s)?.pageHeader?.data?.items;
    if (!Array.isArray(header)) return $done({});
    const keep = header.map(v => !eligible(v));
    if (keep.every(Boolean)) return $done({});
    const a = spans(s, ['pageHeader','data','items']);
    if (!a || a[2].length !== keep.length) return $done({});
    const content = a[2].filter((_, i) => keep[i]).map(([f, l]) => s.slice(f, l)).join(',');
    return $done({body: s.slice(0, a[0]+1) + content + s.slice(a[1])});
  } catch (_) { return $done({}); }
})();
