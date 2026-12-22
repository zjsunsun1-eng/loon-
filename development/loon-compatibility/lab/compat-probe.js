/* Original fixture only, no networking or persistent effects. */
(() => {
  'use strict';
  const max = 4096;
  const url = $request.url;
  const opts = typeof $argument === 'string' ? (() => {
    try { return JSON.parse($argument); } catch { return null; }
  })() : $argument;
  let result = {};
  try {
    const match = /^http:\/\/(?:192\.0\.2\.10|127\.0\.0\.1):18283\/loon-lab\/(feed|bytes)$/.exec(url);
    if (!match || !opts || opts.lab_enabled !== true || $request.method !== 'GET') return;
    if (Number($response.status) !== 200) return;
    const header = name => Object.entries($response.headers || {})
      .find(([key]) => key.toLowerCase() === name)?.[1];
    const encoding = header('content-encoding');
    if (encoding && String(encoding).toLowerCase() !== 'identity') return;
    const expected = match[1] === 'feed' ? 'application/json' : 'application/octet-stream';
    if (String(header('content-type')).split(';')[0].trim().toLowerCase() !== expected) return;
    const source = $response.body;
    if (!(source instanceof Uint8Array) || !source.length || source.length > max) return;
    if (match[1] === 'bytes') {
      result = {body: new Uint8Array(source)};
      return;
    }
    // This fixture format contains ASCII JSON only. Unknown encodings pass through.
    if (source.some(value => value > 127)) return;
    const payload = JSON.parse(String.fromCharCode(...source));
    if (!payload || payload.fixture !== true || !Array.isArray(payload.items)) return;
    const kept = payload.items.filter(row => !(
      row && typeof row === 'object' && row.kind === 'fixture-promotion' && row.paid === true
    ));
    if (kept.length === payload.items.length) return;
    const json = JSON.stringify({...payload, items: kept});
    result = {body: Uint8Array.from(json, c => c.charCodeAt(0))};
  } catch {
    // Parse/shape errors are fail-open, with no body, account, or header logging.
  } finally {
    $done(result);
  }
})();
