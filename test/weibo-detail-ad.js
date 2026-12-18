(() => {
  const unchanged = () => $done({});
  const obj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  // Match only the detail feed's structured ad marker, not text, topic or brand.
  const isAd = (item) => obj(item) && obj(item.data) &&
    (item.data.adType === '广告' || item.data.adType === '廣告') &&
    !['detail', 'comment', 'comments'].includes(item.category);
  try {
    if (!/^https:\/\/api\.weibo\.cn\/2\/statuses\/container_detail(?:\?|$)/.test($request.url) ||
        typeof $response.body !== 'string') return unchanged();
    const root = JSON.parse($response.body);
    if (!obj(root)) return unchanged();
    const lists = [[root, 'items'], [root.pageHeader?.data, 'items']];
    let changed = false;
    for (const [owner, key] of lists) {
      if (!obj(owner) || !Array.isArray(owner[key])) continue;
      const kept = owner[key].filter((item) => !isAd(item));
      if (kept.length !== owner[key].length) {
        owner[key] = kept;
        changed = true;
      }
    }
    return changed ? $done({body: JSON.stringify(root)}) : unchanged();
  } catch (_) { return unchanged(); }
})();
