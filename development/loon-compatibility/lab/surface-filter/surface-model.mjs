// Original local fixture model. Not a Loon hook; no external API or network calls.
const MAX = 64 * 1024;
const PLAIN = /^application\/json(?:\s*;\s*charset\s*=\s*(?:"utf-8"|utf-8))?$/i;
const utf8 = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true});
const enc = new TextEncoder();
const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const owns = (x,k) => Object.prototype.hasOwnProperty.call(x,k);
const label = (headers, key) => {
  const entries = Object.entries(headers).filter(([name]) => name.toLowerCase() === key);
  if (entries.length > 1 || (entries.length === 1 && typeof entries[0][1] !== 'string')) throw Error('header');
  return entries[0]?.[1];
};
export function model(input, opts) {
  // `body` and `headers` always retain their original identities on passthrough.
  const pass = reason => ({changed:false, reason, body:input.body, headers:input.headers});
  try {
    if (!isObject(opts) || !owns(opts,'enabled') || opts.enabled !== true) return pass('off');
    if (input.route !== 'fixture-feed' || input.method !== 'GET' || input.status !== 200) return pass('scope');
    if (!isObject(input.headers)) return pass('header');
    if (Object.keys(input.headers).some(key => /^(content-digest|repr-digest|digest|content-md5|signature|signature-input|content-range)$/i.test(key))) return pass('protected');
    const type = label(input.headers,'content-type');
    const encoding = label(input.headers,'content-encoding');
    const declared = label(input.headers,'content-length');
    if (!type || !PLAIN.test(type.trim()) || (encoding !== undefined && encoding.trim().toLowerCase() !== 'identity')) return pass('format');
    if (!(input.body instanceof Uint8Array) || input.body.length < 1 || input.body.length > MAX) return pass('size');
    if (declared !== undefined && (!/^\d+$/.test(declared) || Number(declared) !== input.body.length)) return pass('length');
    const payload = JSON.parse(utf8.decode(input.body));
    if (!isObject(payload) || payload.fixture !== true || payload.schema !== 1 || payload.surface !== 'feed' || !Array.isArray(payload.items)) return pass('schema');
    const seen = new Set();
    for (const row of payload.items) {
      if (!isObject(row) || typeof row.id !== 'string' || !row.id || seen.has(row.id)) return pass('row');
      seen.add(row.id);
    }
    const removed = payload.items.filter(row => row.type === 'fixture-promo' && row.paid === true && row.slot === 'feed-insert');
    if (!removed.length) return pass('no-match');
    const removedIDs = new Set(removed.map(x => x.id));
    // A delimited, synthetic schema. Only documented references can be repaired.
    // If the active item would be removed (or an unknown root reference is advertised), don't alter anything.
    if (owns(payload,'otherRefs') || removedIDs.has(payload.selectedId)) return pass('reference');
    const next = {...payload, items:payload.items.filter(x => !removedIDs.has(x.id))};
    const body = enc.encode(JSON.stringify(next));
    const headers = {...input.headers};
    // A body mutation invalidates representation validators; this fixture does not serve signed content.
    for (const key of Object.keys(headers)) {
      if (/^(content-length|etag|last-modified)$/i.test(key)) delete headers[key];
    }
    headers['Content-Length'] = String(body.length);
    return {changed:true, reason:'matched', body, headers};
  } catch {
    return pass('invalid');
  }
}
