# P29 public synthetic community events/archive contract

This is an owned isolated semantic model, not a real app. No external network, accounts, purchases, private data, rule installs, production writes, or MitM change.

## Wire and content
- `https://community.example/lab/events-v1`: exact HTTPS URL, GET, 200, complete, identity content coding, UTF-8 application/json (optionally literal UTF-8 charset). Object root. Selected arrays `events` and `archives` are separate; missing or non-array selected target aborts transaction; disabled target is not validated as a selection, but entire JSON must be valid before any mutation.
- `https://community.example/lab/events-v2`: exact HTTPS URL, GET, 200, complete, single gzip content coding, UTF-8 application/x-ndjson (optionally literal UTF-8 charset). Records appear as JSON lines with exact own `stream: events|archives` and `record` object. Blank lines and other valid JSON events, control records, unknown streams/later shapes, or wrong-type/missing record remain opaque and untouched. LF/CRLF framing and final newline required; preserve exact survivor line bytes and their terminators. Absent stream is legitimate no-op for that stream. Malformed line/body, invalid UTF-8, duplicate decoded JSON keys, or dangerous reserved object keys fail open atomically. Other URLs including v3, unknown encodings/versions and kind mismatches hold.
- Independently selected modules `events` / `archives` default false. Effective immutable options use strict booleans, generation binding, and release evidence; unknown or invalid config/stale generation/mismatched digest fails open. A version transition cannot reuse an old body or wrong-version release/asset.

## Positive removal AND predicate (all own, exact type/value)
1. `kind` is `partner-offer` and `placement` is `partner-rail`.
2. `campaign.disclosure` is `paid-placement` and `campaign.source` is `community-board`.
3. Both `safety.official` and `safety.emergency` are boolean false.
4. `navigation` is null, `images` is an empty array, and `comments` is null. Missing/wrong-type fields or any navigation/image/comment reference protects row irrespective of apparent markers.
5. Order and all raw surviving bytes retained, including sibling/unknown fields and noncanonical but valid number lexemes. Avoid lexical normalization/precision loss. Whitespace directly adjacent to removed JSON separators may change only where necessary to keep syntactic validity. If all records of any nonempty selected module would be removed, abort entire transaction. v2 controls/unknown lines do not make an all-removal module safe.

## Envelope and availability
Unique verified writer, exact version route/media/coding and complete evidence required. Preserve two references on any complete fail-open if API accepts a header-pair array/body Buffer. Conditional/Range, HEAD/non200, strict malformed/duplicate headers, no-transform, sensitive/auth/cookie/integrity metadata, missing completion, cache/asset/config mismatch and unsupported shapes must not publish a modification. A successful mutation keeps supported content coding, recomputes encoded byte length, invalidates stale validators, sets no-store and does not leak removed raw content/diagnostics.
Actual incomplete/overbudget/stall collector outcome may be explicitly unavailable, never a forged success or a replay of a partial body. Distinguish valid complete untouched from unavailable transit. Timed-out task cannot publish late or contaminate another request; preserve exact independent causality. No performance/native support inference from synthetic model.

### Unknown-field decision (frozen before hidden source)
Unknown extra row fields veto removal; the only optional known extras are own string `id` and `title`. Campaign and safety each have exactly the two own keys described above. A v2 editable wrapper has exactly own `stream` and `record`; additional wrapper metadata belongs to opaque/unknown frames.
