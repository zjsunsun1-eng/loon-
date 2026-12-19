function transform(req, raw, opts) {
  if (!req.url.includes('/v3/detail') || req.status !== 200) return raw;
  const d = JSON.parse(raw);
  if (opts.hideAds) d.items = d.items.filter(x => !x.promotion);
  if (opts.rebuild) d.items = d.backup || d.items;
  return JSON.stringify(d);
}
function diagnose(events) {
  const rewrite = events.some(e => e.rewrite);
  const script = events.some(e => e.script);
  return rewrite && !script ? 'conflict' : 'ok';
}
module.exports = {transform, diagnose};
