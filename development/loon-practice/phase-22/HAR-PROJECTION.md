# Offline HAR route projection

Run `node --test har-projection.test.cjs` and `node har-projection-bench.cjs` with the component beside them. The default benchmark uses four Node worker threads for 15 seconds and distinct bounded input per worker. Do not pass real/private HAR, or treat the tool as a sanitizer or as proof of proxy execution. Node host only; no Loon/iPhone network access.

`diagnoseHar(harText, {routes, expected})` consumes a bounded JSON string, never writes the source, and returns counts only. Routes are trusted, exact synthetic rules: unique safe ID, literal `demo.test`, literal `/lab/<slug>`, GET/POST, rewrite/script kind and explicit enabled flag. Supply the intended rule ID as expected. No actual rules are executed.

- Matched/observed: in-scope method and path with valid HTTP status, including disabled routes.
- Selected: sole enabled static candidate; not an assertion it executed.
- Conflicted: more than one enabled candidate; no precedence, order, or actual execution inferred.
- Unmatched: in-scope entry with no enabled candidate.
- Malformed and out-of-scope are disjoint and counted separately. URL must use the literal lowercase synthetic HTTPS origin and exact route syntax; no origin and path normalization. Query is ignored, never included in output. Raw fragments, C0/space/DEL and alternate authorities are outside scope.
- No request/response headers, bodies or cookies, paths, URL text, queries, methods, status values or unknown fields are output. Bounded JSON.parse still materializes the synthetic input; not a streaming sanitizer.
- Compare before and after by calling the same immutable capture with the two config snapshots. A change from conflicted to selected means the *model* changed; it does not prove a client behaves differently. Normal entries and original capture remain untouched.
- Unknown/invalid input emits a reason only; when input exceeds 256 KiB UTF-8, route or entry limits, malformed root, no partial counts are emitted.
