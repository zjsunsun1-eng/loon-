# Synthetic audit projection

This Node-only component records diagnostic decisions of an approved, bounded synthetic fixture. It is not a general log collector or sanitizer and is not wired into Loon. Keep ordinary runtime data, real HARs, URLs, account/session IDs, headers, body content, and user IDs outside this component. Never map a production identifier to a supposedly anonymous label and never encode raw data in numeric counts. Narrow dictionaries reduce accidental privacy exposure, not deliberate covert signaling.

- Ledger test: `node --test audit-ledger.test.cjs`.
- Host stress: `node audit-ledger-bench.cjs` (4 worker threads for 15 seconds each by default). Each worker operates its own independent ring. Timings cover synchronous append, not production I/O, upload, iPhone or cross-process shared writes.
- Append uses an exact bounded tuple of synthetic label, stage, outcome, count and elapsedMs. Elapsed duration is immediately reduced to a fixed bucket. The input record is never retained.
- Retained snapshots are chronological detached copies. Invalid records do not evict or advance sequence. At capacity, oldest accepted events are discarded; stats expose that loss. Lifecycle labels are not a stage state machine. Retained count is a numeric sum; other counters are not reconstructed from the current ring.
- Serializer accepts a complete dense array of permitted synthetic indices up to configured capacity. It never produces partial fixture JSON on failure.
- Accessor and proxy records are rejected before reading user values. Validation still inventories own keys to reject extras; callers must pass small projected objects and never give the ledger gigabytes of pre-parsed raw fields. Node process memory, host time, and worker cleanup metrics are host observations only.
